// @ts-nocheck
// Shared Microsoft Graph + Supabase Auth helpers for Outlook Edge Functions.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

export const DEFAULT_OUTLOOK_MAILBOX = "sales@gpsspindles.com";
export const GRAPH_BASE = "https://graph.microsoft.com/v1.0";
export const OUTLOOK_SCOPES =
  "https://graph.microsoft.com/Mail.ReadWrite https://graph.microsoft.com/Mail.Send https://graph.microsoft.com/User.Read offline_access";

export const ALLOWED_MAIL_ROLES = new Set([
  "ADMIN",
  "MANAGEMENT",
  "SALES",
  "PURCHASE",
]);

export const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};

export function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
  });
}

export function errResp(
  status: number,
  error: string,
  message: string,
  extra: Record<string, unknown> = {},
): Response {
  return jsonResponse({ success: false, error, message, ...extra }, status);
}

export function sanitizeError(raw: string): string {
  return raw
    .replace(/Bearer\s+\S+/gi, "Bearer [REDACTED]")
    .replace(/client_secret=\S+/gi, "client_secret=[REDACTED]")
    .replace(/refresh_token=\S+/gi, "refresh_token=[REDACTED]")
    .replace(/password[=:\s]\S+/gi, "password=[REDACTED]")
    .replace(/api[-_]?key[=:\s]\S+/gi, "api_key=[REDACTED]")
    .slice(0, 350);
}

export function getSupabaseClients(jwt?: string) {
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

  if (!supabaseUrl || !supabaseAnonKey || !serviceRoleKey) {
    throw new Error("Missing Supabase runtime environment variables.");
  }

  const adminClient = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const anonClient = jwt
    ? createClient(supabaseUrl, supabaseAnonKey, {
        global: { headers: { Authorization: `Bearer ${jwt}` } },
        auth: { persistSession: false, autoRefreshToken: false },
      })
    : createClient(supabaseUrl, supabaseAnonKey, {
        auth: { persistSession: false, autoRefreshToken: false },
      });

  return { supabaseUrl, adminClient, anonClient };
}

export async function authorizeErpUser(
  req: Request,
  allowedRoles: Set<string> = ALLOWED_MAIL_ROLES,
): Promise<
  | { ok: true; user: any; role: string; adminClient: any; supabaseUrl: string }
  | { ok: false; response: Response }
> {
  const authHeader = req.headers.get("Authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    return {
      ok: false,
      response: errResp(
        401,
        "UNAUTHORIZED",
        "Authentication required. Please log in.",
      ),
    };
  }
  const jwt = authHeader.slice(7);
  const { supabaseUrl, adminClient, anonClient } = getSupabaseClients(jwt);

  const {
    data: { user },
    error: authErr,
  } = await anonClient.auth.getUser();
  if (authErr || !user) {
    return {
      ok: false,
      response: errResp(
        401,
        "UNAUTHORIZED",
        "Invalid or expired authentication token.",
      ),
    };
  }

  const userEmail = (user.email || "").trim().toLowerCase();
  const [{ data: profileRoleRows }, { data: empRoleRows }] = await Promise.all([
    adminClient
      .from("profiles")
      .select("role_id, email, roles(code)")
      .or(userEmail ? `id.eq.${user.id},email.ilike.${userEmail}` : `id.eq.${user.id}`)
      .limit(1),
    adminClient
      .from("employees")
      .select("role_id, email, roles(code)")
      .or(userEmail ? `profile_id.eq.${user.id},email.ilike.${userEmail}` : `profile_id.eq.${user.id}`)
      .limit(1),
  ]);

  const profileCode = profileRoleRows?.[0]?.roles?.code;
  const empCode = empRoleRows?.[0]?.roles?.code;
  const rawRole = profileCode || empCode || user.user_metadata?.role || user.app_metadata?.role || "";
  const userRole = String(rawRole).trim().toUpperCase();

  if (!userRole || !allowedRoles.has(userRole)) {
    return {
      ok: false,
      response: errResp(
        403,
        "FORBIDDEN",
        `Your assigned role (${userRole || "UNASSIGNED"}) is not authorised for Outlook mail access.`,
      ),
    };
  }

  return { ok: true, user, role: userRole, adminClient, supabaseUrl };
}

export function getAzureConfig(supabaseUrl: string) {
  const tenantId = Deno.env.get("AZURE_TENANT_ID")?.trim() || "";
  const clientId = Deno.env.get("AZURE_CLIENT_ID")?.trim() || "";
  const clientSecret = Deno.env.get("AZURE_CLIENT_SECRET")?.trim() || "";
  const mailbox =
    Deno.env.get("OUTLOOK_MAILBOX")?.trim() || DEFAULT_OUTLOOK_MAILBOX;
  const redirectUri = `${supabaseUrl}/functions/v1/outlook-oauth`;
  const configured = Boolean(tenantId && clientId && clientSecret);
  return { tenantId, clientId, clientSecret, mailbox, redirectUri, configured };
}

export async function getOutlookConnectionStatus(adminClient: any) {
  const { data } = await adminClient
    .from("outlook_connections")
    .select(
      "id, mailbox_email, display_name, status, token_expires_at, last_synced_at, last_error, updated_at",
    )
    .eq("id", "primary")
    .maybeSingle();

  if (!data) {
    return {
      connected: false,
      mailbox: Deno.env.get("OUTLOOK_MAILBOX")?.trim() || DEFAULT_OUTLOOK_MAILBOX,
      status: "disconnected",
      last_synced_at: null,
      last_error: null,
    };
  }

  return {
    connected: data.status === "connected",
    mailbox: data.mailbox_email,
    display_name: data.display_name,
    status: data.status,
    token_expires_at: data.token_expires_at,
    last_synced_at: data.last_synced_at,
    last_error: data.last_error,
    updated_at: data.updated_at,
  };
}

/**
 * Returns a valid Microsoft Graph access token, automatically refreshing
 * and saving rotated refresh tokens back to Supabase if expired/near expiry.
 */
export async function getValidOutlookToken(
  adminClient: any,
  supabaseUrl: string,
): Promise<{ accessToken: string; mailboxEmail: string }> {
  const cfg = getAzureConfig(supabaseUrl);
  if (!cfg.configured) {
    throw new Error(
      "Azure secrets missing (AZURE_TENANT_ID / AZURE_CLIENT_ID / AZURE_CLIENT_SECRET).",
    );
  }

  const { data: conn, error } = await adminClient
    .from("outlook_connections")
    .select("*")
    .eq("id", "primary")
    .maybeSingle();

  if (error || !conn || !conn.refresh_token) {
    throw new Error("OUTLOOK_NOT_CONNECTED");
  }

  const expiresMs = new Date(conn.token_expires_at).getTime();
  const stillValid = Number.isFinite(expiresMs) && expiresMs - Date.now() > 120_000;
  if (stillValid && conn.access_token) {
    return { accessToken: conn.access_token, mailboxEmail: conn.mailbox_email };
  }

  // Refresh access token using refresh_token
  const tokenUrl = `https://login.microsoftonline.com/${cfg.tenantId}/oauth2/v2.0/token`;
  const form = new URLSearchParams({
    client_id: cfg.clientId,
    client_secret: cfg.clientSecret,
    grant_type: "refresh_token",
    refresh_token: conn.refresh_token,
    scope: OUTLOOK_SCOPES,
  });

  const res = await fetch(tokenUrl, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: form.toString(),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    console.error("[graph] Token refresh failed:", res.status, errText.slice(0, 300));
    await adminClient
      .from("outlook_connections")
      .update({
        status: "reauth_required",
        last_error: `Token refresh rejected (HTTP ${res.status}). Reconnect Outlook.`,
        updated_at: new Date().toISOString(),
      })
      .eq("id", "primary");
    throw new Error("OUTLOOK_REAUTH_REQUIRED");
  }

  const tok = await res.json();
  const newExpires = new Date(
    Date.now() + ((tok.expires_in ?? 3600) * 1000),
  ).toISOString();

  await adminClient
    .from("outlook_connections")
    .update({
      access_token: tok.access_token,
      refresh_token: tok.refresh_token || conn.refresh_token,
      scope: tok.scope || conn.scope,
      token_expires_at: newExpires,
      status: "connected",
      last_error: null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", "primary");

  return { accessToken: tok.access_token, mailboxEmail: conn.mailbox_email };
}

export async function graphFetch(
  adminClient: any,
  supabaseUrl: string,
  path: string,
  init: RequestInit = {},
): Promise<Response> {
  const { accessToken } = await getValidOutlookToken(adminClient, supabaseUrl);
  const url = path.startsWith("http") ? path : `${GRAPH_BASE}${path}`;
  const headers = new Headers(init.headers || {});
  headers.set("Authorization", `Bearer ${accessToken}`);
  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  return await fetch(url, { ...init, headers });
}
