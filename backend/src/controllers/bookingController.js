import { supabaseAdmin } from '../config/supabase.js';
import { nlp } from '../ai/nlp.js';
import { pushService } from '../services/pushService.js';
import { emailService } from '../services/emailService.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { BOOKING_STATUS } from '../utils/constants.js';

export const bookingController = {
  list: asyncHandler(async (req, res) => {
    const { hall_id, status } = req.query;
    let query = supabaseAdmin
      .from('bookings')
      .select('*, hall:halls(name,village), user:users(name,email)')
      .order('start_time', { ascending: true });

    if (req.user.role === 'resident') query = query.eq('user_id', req.user.id);
    if (hall_id) query = query.eq('hall_id', hall_id);
    if (status) query = query.eq('status', status);

    const { data, error } = await query;
    if (error) throw error;
    res.json({ success: true, data });
  }),

  create: asyncHandler(async (req, res) => {
    const { hall_id, event_name, purpose, attendee_count, start_time, end_time } = req.body;

    const { data, error } = await supabaseAdmin
      .from('bookings')
      .insert({ hall_id, user_id: req.user.id, event_name, purpose, attendee_count, start_time, end_time })
      .select('*, hall:halls(name,village)')
      .single();

    if (error) throw error;
    res.status(201).json({ success: true, data });
  }),

  getById: asyncHandler(async (req, res) => {
    const { data, error } = await supabaseAdmin
      .from('bookings')
      .select('*, hall:halls(name,village,capacity), user:users(name,email,phone)')
      .eq('id', req.params.id)
      .single();

    if (error || !data) return res.status(404).json({ success: false, error: 'Booking not found' });
    if (req.user.role === 'resident' && data.user_id !== req.user.id) {
      return res.status(403).json({ success: false, error: 'Access denied' });
    }
    res.json({ success: true, data });
  }),

  approve: asyncHandler(async (req, res) => {
    const { data: booking, error } = await supabaseAdmin
      .from('bookings')
      .update({ status: BOOKING_STATUS.APPROVED, approved_by: req.user.id, approved_at: new Date().toISOString() })
      .eq('id', req.params.id)
      .eq('status', BOOKING_STATUS.PENDING)
      .select('*, hall:halls(name), user:users(email,name)')
      .single();

    if (error || !booking) return res.status(404).json({ success: false, error: 'Booking not found or already processed' });

    // Push + email notification
    await pushService.notifyBookingUpdate(booking, { id: booking.user_id }, booking.hall);
    await emailService.sendBookingNotification(booking.user.email, {
      eventName: booking.event_name, status: 'approved', hallName: booking.hall.name,
    }).catch(() => {});

    res.json({ success: true, data: booking });
  }),

  reject: asyncHandler(async (req, res) => {
    const { rejection_reason } = req.body;
    const { data: booking, error } = await supabaseAdmin
      .from('bookings')
      .update({ status: BOOKING_STATUS.REJECTED, rejection_reason, approved_by: req.user.id })
      .eq('id', req.params.id)
      .eq('status', BOOKING_STATUS.PENDING)
      .select('*, hall:halls(name), user:users(email,name)')
      .single();

    if (error || !booking) return res.status(404).json({ success: false, error: 'Booking not found or already processed' });

    await pushService.notifyBookingUpdate(booking, { id: booking.user_id }, booking.hall);
    await emailService.sendBookingNotification(booking.user.email, {
      eventName: booking.event_name, status: 'rejected', hallName: booking.hall.name, reason: rejection_reason,
    }).catch(() => {});

    res.json({ success: true, data: booking });
  }),

  cancel: asyncHandler(async (req, res) => {
    let query = supabaseAdmin.from('bookings').update({ status: BOOKING_STATUS.CANCELLED }).eq('id', req.params.id);
    if (req.user.role === 'resident') query = query.eq('user_id', req.user.id);
    const { data, error } = await query.select().single();
    if (error || !data) return res.status(404).json({ success: false, error: 'Booking not found' });
    res.json({ success: true, data });
  }),

  aiParse: asyncHandler(async (req, res) => {
    const { query, hall_id, lang } = req.body;
    const parsed = await nlp.parseBookingIntent(query, lang);
    res.json({ success: true, parsed, hall_id });
  }),
};
