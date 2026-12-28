// @ts-nocheck
// =============================================================================
// GPS SPINDLE ERP — SUPABASE EDGE FUNCTION: outlook-oauth
// Handles one-time Microsoft 365 Delegated OAuth2 login for sales@gpsspindles.com.
// Deploy with `--no-verify-jwt` so Microsoft's browser redirect callback works!
// Security: POST actions (`start_url`, `status`, `disconnect`) explicitly verify
//           Supabase JWT + role via `authorizeErpUser()`.
// =============================================================================

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import {
  ALLOWED_MAIL_ROLES,
  CORS_HEADERS,
  GRAPH_BASE,
  OUTLOOK_SCOPES,
  authorizeErpUser,
  errResp,
  getAzureConfig,
  getOutlookConnectionStatus,
  getSupabaseClients,
  jsonResponse,
  sanitizeError,
} from "../_shared/graph.ts";

function htmlPage(title: string, body: string, isOk: boolean): Response {
  const accent = isOk ? "#15803d" : "#b91c1c";
  const badgeBg = isOk ? "#dcfce7" : "#fee2e2";
  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>${title} — GPSPL ERP</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
           background: #fcf8f9; color: #2b2024; margin: 0; display: flex;
           align-items: center; justify-content: center; min-height: 100vh; padding: 20px; }
    .card { background: #fff; border: 1px solid #e8d7de; border-radius: 12px;
            max-width: 460px; width: 100%; padding: 28px; text-align: center;
            box-shadow: 0 10px 30px rgba(43,32,36,0.08); }
    .badge { display: inline-block; padding: 5px 12px; border-radius: 999px;
             background: ${badgeBg}; color: ${accent}; font-weight: 700; font-size: 12px; }
    h1 { font-size: 20px; margin: 14px 0 8px; }
    p { font-size: 13.5px; color: #6f6267; line-height: 1.5; margin: 6px 0; }
    .btn { display: inline-block; margin-top: 18px; padding: 10px 20px;
           background: #7A1F3D; color: #fff; border-radius: 6px; text-decoration: none;
           font-weight: 600; font-size: 13px; border: none; cursor: pointer; }
  </style>
</head>
<body>
  <div class="card">
    <div class="badge">${isOk ? "CONNECTED" : "ACTION REQUIRED"}</div>
    <h1>${title}</h1>
    ${body}
    <button class="btn" onclick="window.close()">Close Window & Return to ERP</button>
  </div>
</body>
</html>`;
  return new Response(html, {
    status: isOk ? 200 : 400,
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}

function buildAuthUrl(
  cfg: ReturnType<typeof getAzureConfig>,
  state: string,
): string {
  const params = new URLSearchParams({
    client_id: cfg.clientId,
    response_type: "code",
    redirect_uri: cfg.redirectUri,
    response_mode: "query",
    scope: OUTLOOK_SCOPES,
    state,
    login_hint: cfg.mailbox,
    prompt: "select_account",
  });
  return `https://login.microsoftonline.com/${cfg.tenantId}/oauth2/v2.0/authorize?${params.toString()}`;
}

serve(async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: CORS_HEADERS });
  }

  const url = new URL(req.url);

  // ── GET: Microsoft OAuth Callback OR Direct Browser Start ─────────────────
  if (req.method === "GET") {
    try {
      const { supabaseUrl, adminClient } = getSupabaseClients();
      const cfg = getAzureConfig(supabaseUrl);

      if (!cfg.configured) {
        return htmlPage(
          "Azure Secrets Missing",
          "<p>Please configure AZURE_TENANT_ID, AZURE_CLIENT_ID, and AZURE_CLIENT_SECRET in Supabase Edge Function Secrets.</p>",
          false,
        );
      }

      // Direct browser test/start: /outlook-oauth?action=start
      if (url.searchParams.get("action") === "start") {
        const state = crypto.randomUUID() + "-" + crypto.randomUUID();
        const returnUrl = url.searchParams.get("return_url") || null;
        await adminClient.from("outlook_oauth_states").insert({
          state,
          return_url: returnUrl,
        });
        return Response.redirect(buildAuthUrl(cfg, state), 302);
      }

      // Microsoft error redirect
      const oauthErr = url.searchParams.get("error");
      if (oauthErr) {
        const desc = url.searchParams.get("error_description") || oauthErr;
        return htmlPage(
          "Outlook Sign-In Cancelled or Blocked",
          `<p>${sanitizeError(desc)}</p>`,
          false,
        );
      }

      // Microsoft callback: ?code=...&state=...
      const code = url.searchParams.get("code");
      const state = url.searchParams.get("state");
      if (!code || !state) {
        const status = await getOutlookConnectionStatus(adminClient);
        return jsonResponse({
          success: true,
          message: "GPSPL Outlook OAuth endpoint is live.",
          ...status,
        });
      }

      // Validate CSRF state (consume one-time)
      const { data: stateRow } = await adminClient
        .from("outlook_oauth_states")
        .select("*")
        .eq("state", state)
        .maybeSingle();

      if (!stateRow || new Date(stateRow.expires_at).getTime() < Date.now()) {
        return htmlPage(
          "Session Expired",
          "<p>The sign-in state expired or was already used. Please click <strong>Connect Outlook</strong> again inside the ERP.</p>",
          false,
        );
      }

      await adminClient.from("outlook_oauth_states").delete().eq("state", state);

      // Exchange authorization code for access + refresh tokens
      const tokenRes = await fetch(
        `https://login.microsoftonline.com/${cfg.tenantId}/oauth2/v2.0/token`,
        {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: new URLSearchParams({
            client_id: cfg.clientId,
            client_secret: cfg.clientSecret,
            code,
            redirect_uri: cfg.redirectUri,
            grant_type: "authorization_code",
            scope: OUTLOOK_SCOPES,
          }).toString(),
        },
      );

      if (!tokenRes.ok) {
        const errText = await tokenRes.text().catch(() => "");
        console.error("[outlook-oauth] Token exchange failed:", tokenRes.status, errText.slice(0, 400));
        return htmlPage(
          "Token Exchange Failed",
          `<p>Microsoft rejected the sign-in code (HTTP ${tokenRes.status}). Check your Client Secret Value in Supabase Secrets.</p>`,
          false,
        );
      }

      const tok = await tokenRes.json();
      if (!tok.refresh_token) {
        return htmlPage(
          "Refresh Token Missing",
          "<p>Make sure <strong>offline_access</strong> Delegated permission is added in Entra ID, then try connecting again.</p>",
          false,
        );
      }

      // Read mailbox identity from Graph /me
      let mailboxEmail = cfg.mailbox;
      let displayName = "General Precision Spindles";
      try {
        const meRes = await fetch(`${GRAPH_BASE}/me`, {
          headers: { Authorization: `Bearer ${tok.access_token}` },
        });
        if (meRes.ok) {
          const me = await meRes.json();
          mailboxEmail = me.mail || me.userPrincipalName || cfg.mailbox;
          displayName = me.displayName || displayName;
        }
      } catch {
        // Non-fatal; fall back to OUTLOOK_MAILBOX
      }

      const expiresAt = new Date(
        Date.now() + ((tok.expires_in ?? 3600) * 1000),
      ).toISOString();

      await adminClient.from("outlook_connections").upsert({
        id: "primary",
        mailbox_email: mailboxEmail,
        display_name: displayName,
        tenant_id: cfg.tenantId,
        access_token: tok.access_token,
        refresh_token: tok.refresh_token,
        scope: tok.scope || OUTLOOK_SCOPES,
        token_expires_at: expiresAt,
        status: "connected",
        connected_by: stateRow.user_id || null,
        last_error: null,
        updated_at: new Date().toISOString(),
      });

      const returnLink =
        stateRow.return_url && /^https?:\/\//i.test(stateRow.return_url)
          ? `<p style="margin-top:14px"><a href="${stateRow.return_url}" style="color:#7A1F3D;font-weight:600">Return to GPSPL ERP →</a></p>`
          : "";

      return htmlPage(
        "Outlook Connected!",
        `<p><strong>${mailboxEmail}</strong> is now connected to GPSPL ERP.</p>
         <p>Both <strong>GPS-ERP (Web)</strong> and <strong>GPS-Flutter (Desktop/Mobile)</strong> can now sync Inbox/Sent/Drafts and send real emails with PDF attachments.</p>
         ${returnLink}`,
        true,
      );
    } catch (e: any) {
      console.error("[outlook-oauth] GET error:", e?.message);
      return htmlPage(
        "Connection Error",
        `<p>${sanitizeError(String(e?.message || e))}</p>`,
        false,
      );
    }
  }

  // ── POST: Authenticated ERP calls (`status`, `start_url`, `disconnect`) ──
  if (req.method === "POST") {
    const auth = await authorizeErpUser(req, ALLOWED_MAIL_ROLES);
    if (!auth.ok) return auth.response;

    const { adminClient, supabaseUrl, user, role } = auth;
    const cfg = getAzureConfig(supabaseUrl);

    let body: any = {};
    try {
      body = await req.json();
    } catch {
      body = {};
    }

    const action = body.action || "status";

    if (action === "status") {
      const status = await getOutlookConnectionStatus(adminClient);
      return jsonResponse({
        success: true,
        azure_configured: cfg.configured,
        ...status,
      });
    }

    if (action === "start_url") {
      if (!cfg.configured) {
        return errResp(
          503,
          "AZURE_NOT_CONFIGURED",
          "Azure OAuth secrets are not configured in Supabase.",
        );
      }
      const state = crypto.randomUUID() + "-" + crypto.randomUUID();
      await adminClient.from("outlook_oauth_states").insert({
        state,
        user_id: user.id,
        return_url: typeof body.return_url === "string" ? body.return_url : null,
      });
      return jsonResponse({
        success: true,
        auth_url: buildAuthUrl(cfg, state),
        mailbox: cfg.mailbox,
      });
    }

    if (action === "disconnect") {
      if (role !== "ADMIN" && role !== "MANAGEMENT") {
        return errResp(
          403,
          "FORBIDDEN",
          "Only Admin or Management can disconnect the company Outlook mailbox.",
        );
      }
      await adminClient.from("outlook_connections").delete().eq("id", "primary");
      return jsonResponse({ success: true, connected: false });
    }

    return errResp(400, "INVALID_ACTION", `Unknown action: ${action}`);
  }

  return errResp(405, "METHOD_NOT_ALLOWED", "Use GET or POST.");
});
