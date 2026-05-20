import { supabaseAdmin } from '../config/supabase.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const pushController = {
  subscribe: asyncHandler(async (req, res) => {
    const { endpoint, keys } = req.body;
    const { error } = await supabaseAdmin
      .from('push_subscriptions')
      .upsert(
        { user_id: req.user.id, endpoint, p256dh: keys.p256dh, auth: keys.auth },
        { onConflict: 'endpoint' }
      );
    if (error) throw error;
    res.json({ success: true, message: 'Subscribed to push notifications' });
  }),

  unsubscribe: asyncHandler(async (req, res) => {
    const { endpoint } = req.body;
    await supabaseAdmin.from('push_subscriptions').delete().eq('endpoint', endpoint).eq('user_id', req.user.id);
    res.json({ success: true, message: 'Unsubscribed' });
  }),

  getNotifications: asyncHandler(async (req, res) => {
    const { data, error } = await supabaseAdmin
      .from('notifications')
      .select('*')
      .eq('user_id', req.user.id)
      .order('sent_at', { ascending: false })
      .limit(30);
    if (error) throw error;
    res.json({ success: true, data });
  }),

  markRead: asyncHandler(async (req, res) => {
    await supabaseAdmin
      .from('notifications')
      .update({ is_read: true })
      .eq('user_id', req.user.id)
      .eq('id', req.params.id);
    res.json({ success: true });
  }),
};
