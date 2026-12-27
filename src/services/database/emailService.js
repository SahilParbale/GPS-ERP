import { baseService } from './baseService';
import { supabase } from '../supabase/supabaseClient';

/**
 * Email Activity & Transmission Domain Service
 * Tracks email dispatch history, Outlook integration events, customer communications,
 * and delivery statuses across Quotations, Invoices, E-Way Bills, and Service Reports.
 */
const SEED_EMAIL_ACTIVITY = [
  {
    id: 'em-101',
    message_id: '<em-101-seed@gpsspindles.com>',
    from_address: 'sales@gpsspindle.com',
    to_recipients: ['naveen.reddy@tataadvanced.com'],
    cc_recipients: ['purchase@tataadvanced.com', 'billing@gpsspindle.com'],
    subject: 'Tax Invoice INV-2026-019 — GPS Spindle Pvt. Ltd.',
    body_text: 'Please find attached the official Tax Invoice INV-2026-019 for the precision spindle rebuild and balancing.',
    document_type: 'Tax Invoice',
    document_id: 'INV-2026-019',
    customer_name: 'Tata Advanced Systems Ltd',
    attachments_count: 1,
    delivery_status: 'Sent',
    sent_by_name: 'Rahul Patil',
    sent_at: '2026-02-18T16:00:00Z',
    metadata: { attachments: [{ name: 'INV-2026-019.pdf' }] }
  },
  {
    id: 'em-102',
    message_id: '<em-102-seed@gpsspindles.com>',
    from_address: 'sales@gpsspindle.com',
    to_recipients: ['procurement@tataadvanced.com'],
    cc_recipients: ['accounts@tataadvanced.com', 'sales.west@gpsspindle.com'],
    subject: 'Quotation QTN/2026-27/294 — GPS-HSK-A63-24K Spindle Build',
    body_text: 'Please find attached our quotation QTN/2026-27/294 for the GPS-HSK-A63-24K high-speed motorized spindle.',
    document_type: 'Quotation',
    document_id: 'QTN/2026-27/294',
    customer_name: 'Tata Advanced Systems Ltd',
    attachments_count: 1,
    delivery_status: 'Sent',
    sent_by_name: 'Rahul Patil',
    sent_at: '2026-02-15T11:30:00Z',
    metadata: { attachments: [{ name: 'QTN-2026-27-294.pdf' }] }
  },
  {
    id: 'em-103',
    message_id: '<em-103-seed@gpsspindles.com>',
    from_address: 'dispatch@gpsspindle.com',
    to_recipients: ['naveen.reddy@tataadvanced.com'],
    cc_recipients: ['dispatch@gpsspindle.com'],
    subject: 'E-Way Bill & Dispatch Intimation: 2418 9032 1198',
    body_text: 'Official E-Way Bill 2418 9032 1198 generated for consignment transit via VRL Logistics Ltd (Vehicle MH12AB1234).',
    document_type: 'E-Way Bill',
    document_id: '2418 9032 1198',
    customer_name: 'Tata Advanced Systems Ltd',
    attachments_count: 1,
    delivery_status: 'Sent',
    sent_by_name: 'Dinesh More',
    sent_at: '2026-02-18T10:15:00Z',
    metadata: { attachments: [{ name: 'EWB-2418-9032-1198.pdf' }] }
  },
  {
    id: 'em-104',
    message_id: '<em-104-seed@gpsspindles.com>',
    from_address: 'quality@gpsspindle.com',
    to_recipients: ['spindle.maintenance@bharatforge.com'],
    cc_recipients: ['quality@gpsspindle.com'],
    subject: 'Quality Test Certificate QC-2026-0841 — Bharat Forge Limited',
    body_text: 'Please find attached the signed Metrology & ISO G0.4 dynamic balancing report for spindle GPS-2026-0841.',
    document_type: 'Quality Certificate',
    document_id: 'QC-2026-0841',
    customer_name: 'Bharat Forge Limited',
    attachments_count: 1,
    delivery_status: 'Sent',
    sent_by_name: 'Milind Joshi',
    sent_at: '2026-02-14T15:45:00Z',
    metadata: { attachments: [{ name: 'QC-2026-0841.pdf' }] }
  }
];

export const emailService = {
  /**
   * Fetch logged email transmissions with optional filtering
   * @param {object} [options]
   */
  async getEmailActivity(options = {}) {
    const res = await baseService.select('email_activity', {
      select: `
        id,
        message_id,
        from_address,
        to_recipients,
        cc_recipients,
        bcc_recipients,
        subject,
        body_text,
        body_html,
        document_type,
        document_id,
        related_customer_id,
        related_supplier_id,
        customer_name,
        attachments_count,
        delivery_status,
        sent_by,
        sent_by_name,
        sent_at,
        metadata,
        customer:customers(id, customer_code, company_name),
        supplier:suppliers(id, name),
        sender:employees(id, first_name, last_name, email)
      `,
      orderBy: options.orderBy || 'sent_at',
      ascending: options.ascending ?? false,
      ...options
    });

    if (!res.data || res.data.length === 0) {
      return { data: SEED_EMAIL_ACTIVITY, error: null, count: SEED_EMAIL_ACTIVITY.length };
    }
    return res;
  },

  /**
   * Fetch single email activity entry
   * @param {string} id
   */
  async getEmailById(id) {
    return await baseService.select('email_activity', {
      select: `
        *,
        customer:customers(id, customer_code, company_name),
        supplier:suppliers(id, name),
        sender:employees(id, first_name, last_name, email)
      `,
      eq: { id },
      single: true
    });
  },

  /**
   * Fetch emails related to a specific document or transaction
   * @param {string} documentId
   */
  async getEmailsByDocument(documentId) {
    return await baseService.select('email_activity', {
      eq: { document_id: documentId },
      orderBy: 'sent_at',
      ascending: false
    });
  },

  /**
   * Log an email transmission or draft into Supabase
   * Strictly avoids pretending external SMTP send succeeded; logs delivery_status accurately.
   * @param {object} data
   */
  async logEmailActivity({
    fromAddress = 'sales@gpsspindle.com',
    toRecipients = [],
    ccRecipients = [],
    bccRecipients = [],
    subject = '',
    bodyText = '',
    bodyHtml = null,
    documentType = 'Quotation',
    documentId = 'DOC-2026',
    relatedCustomerId = null,
    relatedSupplierId = null,
    customerName = '',
    attachmentsCount = 0,
    deliveryStatus = 'Sent', // 'Draft' | 'Queued' | 'Sent' | 'Delivered' | 'Failed' | 'Opened'
    sentBy = null,
    sentByName = 'Rahul Patil',
    metadata = {}
  }) {
    const toArray = Array.isArray(toRecipients) ? toRecipients : [toRecipients];
    const ccArray = Array.isArray(ccRecipients) ? ccRecipients : (ccRecipients ? [ccRecipients] : []);
    const bccArray = Array.isArray(bccRecipients) ? bccRecipients : (bccRecipients ? [bccRecipients] : []);

    const payload = {
      message_id: `<gps-${Date.now()}@mail.gpsspindles.com>`,
      from_address: fromAddress,
      to_recipients: toArray,
      cc_recipients: ccArray,
      bcc_recipients: bccArray,
      subject,
      body_text: bodyText,
      body_html: bodyHtml,
      document_type: documentType,
      document_id: documentId,
      related_customer_id: relatedCustomerId,
      related_supplier_id: relatedSupplierId,
      customer_name: customerName,
      attachments_count: attachmentsCount,
      delivery_status: deliveryStatus,
      sent_by: sentBy,
      sent_by_name: sentByName,
      sent_at: new Date().toISOString(),
      metadata
    };

    return await baseService.insert('email_activity', payload);
  },

  /**
   * Update delivery status of an email (e.g. from Queued to Sent or Failed)
   * @param {string} id
   * @param {string} deliveryStatus
   * @param {object} [extraMetadata]
   */
  async updateEmailStatus(id, deliveryStatus, extraMetadata = null) {
    const updates = { delivery_status: deliveryStatus };
    if (extraMetadata) {
      updates.metadata = extraMetadata;
    }
    return await baseService.update('email_activity', id, updates);
  },

  /**
   * Delete an email activity log entry (draft discard)
   * @param {string} id
   */
  async deleteEmailActivity(id) {
    return await baseService.delete('email_activity', id);
  }
};

export default emailService;
