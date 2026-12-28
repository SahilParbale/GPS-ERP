// Live Microsoft Graph Outlook Service (via Supabase Edge Functions)
// No Azure secrets or Outlook tokens ever touch browser memory or localStorage.
import { supabase } from './supabase/supabaseClient';

async function invokeFn(name, body) {
  if (!supabase) {
    return { success: false, error: 'SUPABASE_NOT_CONFIGURED', message: 'Supabase client is not configured.' };
  }
  const { data, error } = await supabase.functions.invoke(name, { body });
  if (error) {
    return {
      success: false,
      error: error.name || 'FUNCTION_ERROR',
      message: error.message || `Failed to call ${name}`,
    };
  }
  return data || { success: false };
}

export const outlookLiveService = {
  async getStatus() {
    return invokeFn('outlook-oauth', { action: 'status' });
  },

  async getConnectUrl(returnUrl = window.location.href) {
    return invokeFn('outlook-oauth', { action: 'start_url', return_url: returnUrl });
  },

  async disconnect() {
    return invokeFn('outlook-oauth', { action: 'disconnect' });
  },

  async getFolders() {
    return invokeFn('outlook-sync', { action: 'folders' });
  },

  async listMessages({ folder = 'inbox', top = 35, skip = 0, search = '' } = {}) {
    return invokeFn('outlook-sync', { action: 'messages', folder, top, skip, search });
  },

  async getMessage(messageId, folder = 'inbox') {
    return invokeFn('outlook-sync', { action: 'message', message_id: messageId, folder });
  },

  async downloadAttachment(messageId, attachmentId) {
    return invokeFn('outlook-sync', {
      action: 'attachment',
      message_id: messageId,
      attachment_id: attachmentId,
    });
  },

  async markRead(messageId, isRead = true) {
    return invokeFn('outlook-sync', {
      action: 'mark_read',
      message_id: messageId,
      is_read: isRead,
    });
  },

  async setFlag(messageId, flagged) {
    return invokeFn('outlook-sync', {
      action: 'flag',
      message_id: messageId,
      flagged,
    });
  },

  async moveMessage(messageId, destination = 'archive') {
    return invokeFn('outlook-sync', {
      action: 'move',
      message_id: messageId,
      destination,
    });
  },

  async deleteMessage(messageId) {
    return invokeFn('outlook-sync', { action: 'delete', message_id: messageId });
  },

  async reply(messageId, comment, replyAll = false) {
    return invokeFn('outlook-sync', {
      action: 'reply',
      message_id: messageId,
      comment,
      reply_all: replyAll,
    });
  },
};

export default outlookLiveService;
