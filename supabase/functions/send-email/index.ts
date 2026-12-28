// @ts-nocheck
// =============================================================================
// GPS SPINDLE ERP — SUPABASE EDGE FUNCTION: send-email
// Primary provider: Microsoft Graph (sales@gpsspindles.com Delegated OAuth)
//   - Supports real PDF base64 attachments (`contentBytes`)
//   - Saves sent emails straight to Outlook Sent Items
// Fallback providers: Resend API → SMTP (if Outlook is not connected yet)
// =============================================================================

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import {
  ALLOWED_MAIL_ROLES,
  CORS_HEADERS,
  DEFAULT_OUTLOOK_MAILBOX,
  authorizeErpUser,
  errResp,
  getOutlookConnectionStatus,
  graphFetch,
  jsonResponse,
  sanitizeError,
} from "../_shared/graph.ts";

interface AttachmentInput {
  name: string;
  size?: string;
  contentType?: string;
  contentBytes?: string; // base64 bytes for real PDF/file attachments via Graph
  document_id?: string;
}

interface SendEmailPayload {
  to: string[];
  cc?: string[];
  bcc?: string[];
  from?: string;
  subject: string;
  body_text?: string;
  body_html?: string;
  document_type?: string;
  document_id?: string;
  customer_name?: string;
  related_customer_id?: string;
  related_supplier_id?: string;
  attachments?: AttachmentInput[];
  sent_by_name?: string;
  idempotency_key: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

serve(async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: CORS_HEADERS });
  }
  if (req.method !== "POST") {
    return errResp(405, "METHOD_NOT_ALLOWED", "Only POST requests are accepted.");
  }

  const auth = await authorizeErpUser(req, ALLOWED_MAIL_ROLES);
  if (!auth.ok) return auth.response;

  const { user, adminClient, supabaseUrl } = auth;

  let payload: SendEmailPayload;
  try {
    payload = (await req.json()) as SendEmailPayload;
  } catch {
    return errResp(400, "INVALID_PAYLOAD", "Request body must be valid JSON.");
  }

  const {
    to,
    cc,
    bcc,
    from: fromAddr,
    subject,
    body_text,
    body_html,
    document_type,
    document_id,
    customer_name,
    related_customer_id,
    related_supplier_id,
    attachments,
    sent_by_name,
    idempotency_key,
  } = payload;

  if (!idempotency_key || !idempotency_key.trim()) {
    return errResp(400, "INVALID_PAYLOAD", "idempotency_key is required.");
  }
  if (!Array.isArray(to) || to.length === 0) {
    return errResp(400, "VALIDATION_ERROR", "At least one 'to' recipient is required.");
  }
  const invalidTo = to.filter((e) => !EMAIL_REGEX.test(String(e).trim()));
  if (invalidTo.length > 0) {
    return errResp(
      400,
      "INVALID_RECIPIENT",
      `Invalid email address(es): ${invalidTo.join(", ")}`,
    );
  }
  if (Array.isArray(cc)) {
    const invalidCc = cc.filter((e) => !EMAIL_REGEX.test(String(e).trim()));
    if (invalidCc.length > 0) {
      return errResp(
        400,
        "INVALID_RECIPIENT",
        `Invalid CC address(es): ${invalidCc.join(", ")}`,
      );
    }
  }
  if (!subject || !String(subject).trim()) {
    return errResp(400, "VALIDATION_ERROR", "Email subject is required.");
  }

  const cleanTo = to.map((e) => String(e).trim());
  const cleanCc = (cc || []).map((e) => String(e).trim()).filter(Boolean);
  const cleanBcc = (bcc || []).map((e) => String(e).trim()).filter(Boolean);
  const senderAddress = fromAddr || DEFAULT_OUTLOOK_MAILBOX;

  // ── Atomic idempotency check + Queued row (non-fatal fallback if RPC missing) ─
  let email_activity_id: string | null = null;
  const { data: beginRows, error: beginErr } = await adminClient.rpc(
    "begin_email_send",
    {
      p_idempotency_key: idempotency_key,
      p_from_address: senderAddress,
      p_to_recipients: cleanTo,
      p_cc_recipients: cleanCc,
      p_bcc_recipients: cleanBcc,
      p_subject: subject.trim(),
      p_body_text: body_text || null,
      p_body_html: body_html || null,
      p_document_type: document_type || "Quotation",
      p_document_id: document_id || "DOC",
      p_related_customer_id: related_customer_id || null,
      p_related_supplier_id: related_supplier_id || null,
      p_customer_name: customer_name || null,
      p_attachments_count: Array.isArray(attachments) ? attachments.length : 0,
      p_sent_by: user.id,
      p_sent_by_name: sent_by_name || user.email || "ERP User",
      p_metadata: {
        attachments: (attachments || []).map((a) => ({
          name: a.name,
          size: a.size || "",
          has_bytes: Boolean(a.contentBytes),
        })),
      },
    },
  );

  if (beginErr) {
    console.error("[send-email] begin_email_send RPC error (continuing directly):", beginErr.message);
  } else if (Array.isArray(beginRows) && beginRows.length > 0) {
    const row = beginRows[0];
    email_activity_id = row.email_activity_id;
    if (row.is_duplicate && row.existing_status === "Sent") {
      return jsonResponse({
        success: true,
        idempotent: true,
        email_activity_id,
        status: "Sent",
        message: "This email was already delivered.",
      });
    }
  }

  // ── Detect Provider Priority: Microsoft Graph → Resend → SMTP ────────────
  const outlookStatus = await getOutlookConnectionStatus(adminClient);
  const resendApiKey = Deno.env.get("RESEND_API_KEY");
  const smtpHost = Deno.env.get("SMTP_HOST");

  if (!outlookStatus.connected && !resendApiKey && !smtpHost) {
    if (email_activity_id) {
      try {
        await adminClient
          .from("email_activity")
          .update({
            delivery_status: "Failed",
            metadata: {
              idempotency_key,
              error_code: "OUTLOOK_NOT_CONNECTED",
              error_message:
                "Outlook is not connected yet. Connect sales@gpsspindles.com in Email Register.",
              failed_at: new Date().toISOString(),
            },
          })
          .eq("id", email_activity_id);
      } catch {}
    }

    return errResp(
      503,
      "OUTLOOK_NOT_CONNECTED",
      "Outlook mailbox is not connected yet. Open Email Register and click Connect Outlook.",
      { email_activity_id, status: "Failed" },
    );
  }

  let providerMessageId = `<gps-${Date.now()}@gpsspindles.com>`;
  let sendError: string | null = null;
  let providerUsed = "none";

  try {
    // ── 1. Microsoft Graph (Primary — saves directly to Outlook Sent Items!) ─
    if (outlookStatus.connected) {
      providerUsed = "microsoft_graph";

      const graphAttachments = (attachments || [])
        .filter((a) => typeof a.contentBytes === "string" && a.contentBytes.length > 0)
        .map((a) => ({
          "@odata.type": "#microsoft.graph.fileAttachment",
          name: a.name,
          contentType: a.contentType || "application/pdf",
          contentBytes: a.contentBytes,
        }));

      const messagePayload: Record<string, unknown> = {
        subject: subject.trim(),
        body: {
          contentType: body_html ? "HTML" : "Text",
          content: body_html || body_text || "(No message body)",
        },
        toRecipients: cleanTo.map((address) => ({ emailAddress: { address } })),
      };
      if (cleanCc.length > 0) {
        messagePayload.ccRecipients = cleanCc.map((address) => ({
          emailAddress: { address },
        }));
      }
      if (cleanBcc.length > 0) {
        messagePayload.bccRecipients = cleanBcc.map((address) => ({
          emailAddress: { address },
        }));
      }
      if (graphAttachments.length > 0) {
        messagePayload.attachments = graphAttachments;
      }

      const graphRes = await graphFetch(adminClient, supabaseUrl, "/me/sendMail", {
        method: "POST",
        body: JSON.stringify({
          message: messagePayload,
          saveToSentItems: true,
        }),
      });

      if (!graphRes.ok) {
        const errText = await graphRes.text().catch(() => "");
        console.error("[send-email] Graph error:", graphRes.status, errText.slice(0, 400));
        throw new Error(`Microsoft Graph rejected sendMail (HTTP ${graphRes.status}).`);
      }

      providerMessageId = `graph:${Date.now()}:${outlookStatus.mailbox}`;

    // ── 2. Resend API (Fallback) ────────────────────────────────────────────
    } else if (resendApiKey) {
      providerUsed = "resend";
      const resendBody: Record<string, unknown> = {
        from: senderAddress,
        to: cleanTo,
        subject: subject.trim(),
      };
      if (cleanCc.length > 0) resendBody.cc = cleanCc;
      if (cleanBcc.length > 0) resendBody.bcc = cleanBcc;
      if (body_html) {
        resendBody.html = body_html;
        if (body_text) resendBody.text = body_text;
      } else {
        resendBody.text = body_text || "(No message body)";
      }

      const resendRes = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(resendBody),
      });
      if (!resendRes.ok) {
        throw new Error(`Resend API rejected request (HTTP ${resendRes.status}).`);
      }
      const resendData = await resendRes.json();
      if (resendData.id) providerMessageId = `resend:${resendData.id}`;

    // ── 3. SMTP (Fallback) ──────────────────────────────────────────────────
    } else if (smtpHost) {
      providerUsed = "smtp";
      const smtpPort = parseInt(Deno.env.get("SMTP_PORT") ?? "587");
      const smtpUser = Deno.env.get("SMTP_USER") ?? "";
      const smtpPassword = Deno.env.get("SMTP_PASSWORD") ?? "";
      const smtpFromEmail = Deno.env.get("SMTP_FROM_EMAIL") || senderAddress;
      const smtpFromName =
        Deno.env.get("SMTP_FROM_NAME") || "General Precision Spindles";
      const { SmtpClient } = await import(
        "https://deno.land/x/denomailer@1.6.0/mod.ts"
      );
      const client = new SmtpClient({ debug: false });
      await client.connectTLS({
        hostname: smtpHost,
        port: smtpPort,
        username: smtpUser,
        password: smtpPassword,
      });
      await client.send({
        from: `${smtpFromName} <${smtpFromEmail}>`,
        to: cleanTo.join(", "),
        cc: cleanCc.length > 0 ? cleanCc.join(", ") : undefined,
        subject: subject.trim(),
        content: body_text || "Please see the document referenced in this email.",
        html: body_html || undefined,
      });
      await client.close();
    }
  } catch (err: unknown) {
    const rawMsg = err instanceof Error ? err.message : String(err);
    sendError = sanitizeError(rawMsg);
  }

  if (sendError) {
    if (email_activity_id) {
      try {
        await adminClient
          .from("email_activity")
          .update({
            delivery_status: "Failed",
            metadata: {
              idempotency_key,
              error_code: "EMAIL_SEND_FAILED",
              error_message: sendError,
              provider: providerUsed,
              failed_at: new Date().toISOString(),
            },
          })
          .eq("id", email_activity_id);
      } catch {}
    }

    try {
      await adminClient.from("audit_logs").insert({
        user_id: user.id,
        user_email: user.email,
        action: "INSERT",
        module: "Commercial",
        table_name: "email_activity",
        record_id: email_activity_id,
        summary_message: `Email delivery FAILED via ${providerUsed}. Doc: ${document_id || "N/A"}, To: ${cleanTo[0]}`,
      });
    } catch {}

    return errResp(502, "PROVIDER_REJECTION", sendError, {
      email_activity_id,
      status: "Failed",
    });
  }

  if (email_activity_id) {
    try {
      await adminClient
        .from("email_activity")
        .update({
          delivery_status: "Sent",
          message_id: providerMessageId,
          metadata: {
            idempotency_key,
            provider: providerUsed,
            mailbox: outlookStatus.connected ? outlookStatus.mailbox : senderAddress,
            sent_at: new Date().toISOString(),
          },
        })
        .eq("id", email_activity_id);
    } catch {}
  }

  try {
    await adminClient.from("audit_logs").insert({
      user_id: user.id,
      user_email: user.email,
      action: "INSERT",
      module: "Commercial",
      table_name: "email_activity",
      record_id: email_activity_id,
      summary_message: `Email sent via ${providerUsed}. Doc: ${document_id || "N/A"}, To: ${cleanTo.join(", ")}`,
    });
  } catch {}

  return jsonResponse({
    success: true,
    email_activity_id,
    message_id: providerMessageId,
    status: "Sent",
    provider: providerUsed,
  });
});
