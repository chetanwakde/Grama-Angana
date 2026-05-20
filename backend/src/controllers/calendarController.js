import { supabaseAdmin } from '../config/supabase.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const calendarController = {
  monthly: asyncHandler(async (req, res) => {
    const { hallId, year, month } = req.params;
    const start = new Date(`${year}-${month.padStart(2, '0')}-01T00:00:00Z`);
    const end = new Date(start);
    end.setMonth(end.getMonth() + 1);

    const { data, error } = await supabaseAdmin
      .from('bookings')
      .select('id, event_name, start_time, end_time, status, user:users(name)')
      .eq('hall_id', hallId)
      .in('status', ['pending', 'approved'])
      .gte('start_time', start.toISOString())
      .lt('start_time', end.toISOString())
      .order('start_time');

    if (error) throw error;

    // Build day-keyed slot map
    const slots = {};
    for (const b of data) {
      const day = b.start_time.split('T')[0];
      if (!slots[day]) slots[day] = [];
      slots[day].push({ id: b.id, event_name: b.event_name, start_time: b.start_time, end_time: b.end_time, status: b.status });
    }

    res.json({ success: true, hallId, year, month, slots });
  }),

  week: asyncHandler(async (req, res) => {
    const { hallId } = req.params;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const weekEnd = new Date(today);
    weekEnd.setDate(weekEnd.getDate() + 7);

    const { data, error } = await supabaseAdmin
      .from('bookings')
      .select('id, event_name, start_time, end_time, status')
      .eq('hall_id', hallId)
      .in('status', ['pending', 'approved'])
      .gte('start_time', today.toISOString())
      .lt('start_time', weekEnd.toISOString())
      .order('start_time');

    if (error) throw error;
    res.json({ success: true, data });
  }),
};
