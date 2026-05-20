import webpush from 'web-push';
import { env } from '../config/env.js';
import { supabaseAdmin } from '../config/supabase.js';
import { logger } from '../utils/logger.js';

webpush.setVapidDetails(env.VAPID_SUBJECT, env.VAPID_PUBLIC_KEY, env.VAPID_PRIVATE_KEY);

export const pushService = {
  async sendToUser(userId, payload) {
    const { data: subs } = await supabaseAdmin
      .from('push_subscriptions')
      .select('*')
      .eq('user_id', userId);

    if (!subs?.length) return;

    const results = await Promise.allSettled(
      subs.map((sub) =>
        webpush.sendNotification(
          { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } },
          JSON.stringify(payload)
        )
      )
    );

    // Remove stale subscriptions
    const staleIds = subs
      .filter((_, i) => results[i].status === 'rejected')
      .map((s) => s.id);

    if (staleIds.length) {
      await supabaseAdmin.from('push_subscriptions').delete().in('id', staleIds);
    }
  },

  async notifyBookingUpdate(booking, user, hall) {
    const isApproved = booking.status === 'approved';
    await this.sendToUser(user.id, {
      title: isApproved ? '✅ Booking Approved' : '❌ Booking Rejected',
      body: isApproved
        ? `${booking.event_name} at ${hall.name} is confirmed!`
        : `${booking.event_name} was rejected. ${booking.rejection_reason || ''}`,
      data: { type: 'booking', bookingId: booking.id },
      icon: '/icons/icon-192.png',
    });
  },

  async notifyMaintenanceMilestone(item, percent) {
    // Notify all subscribers of the hall
    const { data: subs } = await supabaseAdmin
      .from('push_subscriptions')
      .select('user_id')
      .neq('user_id', null);

    const userIds = [...new Set(subs?.map((s) => s.user_id))];
    await Promise.allSettled(
      userIds.map((uid) =>
        this.sendToUser(uid, {
          title: `🔧 Maintenance ${percent}% Funded!`,
          body: `"${item.title}" has reached ${percent}% of its funding goal.`,
          data: { type: 'maintenance', itemId: item.id },
          icon: '/icons/icon-192.png',
        })
      )
    );
  },
};
