// @ts-nocheck
// =============================================================================
// GPS SPINDLE ERP — SUPABASE EDGE FUNCTION: outlook-sync
// Live 2-way Microsoft Graph mail sync for sales@gpsspindles.com.
// Actions: folders | messages | message | attachment | mark_read | flag |
//          delete | move | reply
// =============================================================================

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import {
  ALLOWED_MAIL_ROLES,
  CORS_HEADERS,
  authorizeErpUser,
  errResp,
  getOutlookConnectionStatus,
  graphFetch,
  jsonResponse,
  sanitizeError,
} from "../_shared/graph.ts";

const WELL_KNOWN_FOLDERS: Record<string, string> = {
  inbox: "inbox",
  sent: "sentitems",
  sentitems: "sentitems",
  drafts: "drafts",
  archive: "archive",
  deleted: "deleteditems",
  deleteditems: "deleteditems",
  junk: "junkemail",
  junkemail: "junkemail",
};

function mapMessageSummary(m: any, folderKey: string) {
  const fromAddr = m.from?.emailAddress || {};
  const toList = (m.toRecipients || []).map(
    (r: any) => r.emailAddress?.address || "",
  ).filter(Boolean);
  const ccList = (m.ccRecipients || []).map(
    (r: any) => r.emailAddress?.address || "",
  ).filter(Boolean);
  const received = m.receivedDateTime || m.sentDateTime || m.createdDateTime;
  const ts = received ? new Date(received).getTime() : Date.now();

  return {
    id: m.id,
    internetMessageId: m.internetMessageId || m.id,
    folder: folderKey,
    tab: m.inferenceClassification === "other" ? "other" : "focused",
    sender: fromAddr.name || fromAddr.address || "Unknown Sender",
    senderEmail: fromAddr.address || "",
    recipient: toList[0] || "",
    recipientName: m.toRecipients?.[0]?.emailAddress?.name || toList[0] || "",
    allRecipients: toList,
    cc: ccList,
    subject: m.subject || "(No subject)",
    preview: m.bodyPreview || "",
    date: received
      ? new Date(received).toLocaleString("en-IN", {
          timeZone: "Asia/Kolkata",
          day: "2-digit",
          month: "short",
          hour: "numeric",
          minute: "2-digit",
          hour12: true,
        })
      : "",
    receivedDateTime: received,
    timestamp: ts,
    isUnread: m.isRead === false,
    isFlagged: m.flag?.flagStatus === "flagged",
    hasAttachments: Boolean(m.hasAttachments),
    webLink: m.webLink || null,
    status: m.isDraft ? "Draft" : (folderKey === "sent" ? "Sent" : "Received"),
    source: "outlook_live",
  };
}

serve(async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: CORS_HEADERS });
  }
  if (req.method !== "POST") {
    return errResp(405, "METHOD_NOT_ALLOWED", "Only POST requests are accepted.");
  }

  const auth = await authorizeErpUser(req, ALLOWED_MAIL_ROLES);
  if (!auth.ok) return auth.response;

  const { adminClient, supabaseUrl } = auth;

  let body: any = {};
  try {
    body = await req.json();
  } catch {
    return errResp(400, "INVALID_PAYLOAD", "Request body must be valid JSON.");
  }

  const action = body.action || "messages";

  try {
    // ── 1. Folders & Unread Counts ──────────────────────────────────────────
    if (action === "folders") {
      const res = await graphFetch(
        adminClient,
        supabaseUrl,
        "/me/mailFolders?$top=30&$select=id,displayName,unreadItemCount,totalItemCount",
      );
      if (!res.ok) {
        const txt = await res.text().catch(() => "");
        return errResp(res.status, "GRAPH_ERROR", sanitizeError(txt));
      }
      const data = await res.json();
      const status = await getOutlookConnectionStatus(adminClient);
      return jsonResponse({
        success: true,
        mailbox: status.mailbox,
        folders: (data.value || []).map((f: any) => ({
          id: f.id,
          name: f.displayName,
          unread: f.unreadItemCount ?? 0,
          total: f.totalItemCount ?? 0,
        })),
      });
    }

    // ── 2. List Messages ────────────────────────────────────────────────────
    if (action === "messages") {
      const rawFolder = String(body.folder || "inbox").toLowerCase();
      const graphFolder = WELL_KNOWN_FOLDERS[rawFolder] || rawFolder;
      const top = Math.min(Math.max(Number(body.top) || 35, 1), 100);
      const skip = Math.max(Number(body.skip) || 0, 0);
      const search = typeof body.search === "string" ? body.search.trim() : "";

      const select =
        "id,internetMessageId,subject,bodyPreview,from,toRecipients,ccRecipients,receivedDateTime,sentDateTime,createdDateTime,isRead,isDraft,hasAttachments,flag,inferenceClassification,webLink";

      let path: string;
      const headers: Record<string, string> = {};
      if (search) {
        const safeQ = search.replace(/"/g, "");
        path = `/me/mailFolders/${encodeURIComponent(graphFolder)}/messages?$top=${top}&$search="${encodeURIComponent(safeQ)}"&$select=${select}`;
        headers["ConsistencyLevel"] = "eventual";
      } else {
        path = `/me/mailFolders/${encodeURIComponent(graphFolder)}/messages?$top=${top}&$skip=${skip}&$orderby=receivedDateTime desc&$select=${select}`;
      }

      const res = await graphFetch(adminClient, supabaseUrl, path, { headers });
      if (!res.ok) {
        const txt = await res.text().catch(() => "");
        return errResp(res.status, "GRAPH_ERROR", sanitizeError(txt));
      }
      const data = await res.json();

      await adminClient
        .from("outlook_connections")
        .update({ last_synced_at: new Date().toISOString() })
        .eq("id", "primary");

      return jsonResponse({
        success: true,
        folder: rawFolder,
        messages: (data.value || []).map((m: any) =>
          mapMessageSummary(m, rawFolder),
        ),
        nextLink: data["@odata.nextLink"] || null,
      });
    }

    // ── 3. Full Message Body + Attachments Metadata ─────────────────────────
    if (action === "message") {
      const id = String(body.message_id || "").trim();
      if (!id) return errResp(400, "MISSING_ID", "message_id is required.");

      const [msgRes, attRes] = await Promise.all([
        graphFetch(
          adminClient,
          supabaseUrl,
          `/me/messages/${encodeURIComponent(id)}?$select=id,subject,body,bodyPreview,from,toRecipients,ccRecipients,bccRecipients,receivedDateTime,sentDateTime,isRead,isDraft,hasAttachments,flag,webLink`,
        ),
        graphFetch(
          adminClient,
          supabaseUrl,
          `/me/messages/${encodeURIComponent(id)}/attachments?$select=id,name,contentType,size,isInline`,
        ),
      ]);

      if (!msgRes.ok) {
        const txt = await msgRes.text().catch(() => "");
        return errResp(msgRes.status, "GRAPH_ERROR", sanitizeError(txt));
      }
      const m = await msgRes.json();
      const attJson = attRes.ok ? await attRes.json() : { value: [] };

      return jsonResponse({
        success: true,
        message: {
          ...mapMessageSummary(m, String(body.folder || "inbox")),
          bodyContent: m.body?.content || "",
          bodyContentType: m.body?.contentType || "html",
          attachments: (attJson.value || [])
            .filter((a: any) => !a.isInline)
            .map((a: any) => ({
              id: a.id,
              name: a.name,
              contentType: a.contentType,
              size: a.size,
            })),
        },
      });
    }

    // ── 4. Download Attachment (base64) ─────────────────────────────────────
    if (action === "attachment") {
      const msgId = String(body.message_id || "").trim();
      const attId = String(body.attachment_id || "").trim();
      if (!msgId || !attId) {
        return errResp(400, "MISSING_ID", "message_id and attachment_id are required.");
      }
      const res = await graphFetch(
        adminClient,
        supabaseUrl,
        `/me/messages/${encodeURIComponent(msgId)}/attachments/${encodeURIComponent(attId)}`,
      );
      if (!res.ok) {
        const txt = await res.text().catch(() => "");
        return errResp(res.status, "GRAPH_ERROR", sanitizeError(txt));
      }
      const a = await res.json();
      return jsonResponse({
        success: true,
        name: a.name,
        contentType: a.contentType,
        size: a.size,
        contentBytes: a.contentBytes || null,
      });
    }

    // ── 5. Mark Read / Unread ───────────────────────────────────────────────
    if (action === "mark_read") {
      const id = String(body.message_id || "").trim();
      if (!id) return errResp(400, "MISSING_ID", "message_id is required.");
      const res = await graphFetch(
        adminClient,
        supabaseUrl,
        `/me/messages/${encodeURIComponent(id)}`,
        {
          method: "PATCH",
          body: JSON.stringify({ isRead: Boolean(body.is_read ?? true) }),
        },
      );
      if (!res.ok) {
        const txt = await res.text().catch(() => "");
        return errResp(res.status, "GRAPH_ERROR", sanitizeError(txt));
      }
      return jsonResponse({ success: true });
    }

    // ── 6. Flag / Unflag ────────────────────────────────────────────────────
    if (action === "flag") {
      const id = String(body.message_id || "").trim();
      if (!id) return errResp(400, "MISSING_ID", "message_id is required.");
      const res = await graphFetch(
        adminClient,
        supabaseUrl,
        `/me/messages/${encodeURIComponent(id)}`,
        {
          method: "PATCH",
          body: JSON.stringify({
            flag: { flagStatus: body.flagged ? "flagged" : "notFlagged" },
          }),
        },
      );
      if (!res.ok) {
        const txt = await res.text().catch(() => "");
        return errResp(res.status, "GRAPH_ERROR", sanitizeError(txt));
      }
      return jsonResponse({ success: true });
    }

    // ── 7. Move to Folder (e.g. archive / deleteditems) ─────────────────────
    if (action === "move" || action === "delete") {
      const id = String(body.message_id || "").trim();
      if (!id) return errResp(400, "MISSING_ID", "message_id is required.");
      const destKey =
        action === "delete"
          ? "deleteditems"
          : WELL_KNOWN_FOLDERS[String(body.destination || "archive").toLowerCase()] ||
            String(body.destination || "archive");
      const res = await graphFetch(
        adminClient,
        supabaseUrl,
        `/me/messages/${encodeURIComponent(id)}/move`,
        {
          method: "POST",
          body: JSON.stringify({ destinationId: destKey }),
        },
      );
      if (!res.ok) {
        const txt = await res.text().catch(() => "");
        return errResp(res.status, "GRAPH_ERROR", sanitizeError(txt));
      }
      return jsonResponse({ success: true });
    }

    // ── 8. Threaded Reply ───────────────────────────────────────────────────
    if (action === "reply") {
      const id = String(body.message_id || "").trim();
      const comment = String(body.comment || "").trim();
      if (!id || !comment) {
        return errResp(400, "VALIDATION_ERROR", "message_id and comment are required.");
      }
      const endpoint = body.reply_all ? "replyAll" : "reply";
      const res = await graphFetch(
        adminClient,
        supabaseUrl,
        `/me/messages/${encodeURIComponent(id)}/${endpoint}`,
        {
          method: "POST",
          body: JSON.stringify({ comment }),
        },
      );
      if (!res.ok) {
        const txt = await res.text().catch(() => "");
        return errResp(res.status, "GRAPH_ERROR", sanitizeError(txt));
      }
      return jsonResponse({ success: true });
    }

    return errResp(400, "INVALID_ACTION", `Unknown action: ${action}`);
  } catch (err: any) {
    const msg = String(err?.message || err);
    if (msg === "OUTLOOK_NOT_CONNECTED") {
      return errResp(
        409,
        "OUTLOOK_NOT_CONNECTED",
        "Outlook is not connected yet. Click Connect Outlook to sign in once with sales@gpsspindles.com.",
      );
    }
    if (msg === "OUTLOOK_REAUTH_REQUIRED") {
      return errResp(
        401,
        "OUTLOOK_REAUTH_REQUIRED",
        "Outlook session expired. Please reconnect sales@gpsspindles.com.",
      );
    }
    console.error("[outlook-sync] Error:", msg);
    return errResp(500, "SERVER_ERROR", sanitizeError(msg));
  }
});
