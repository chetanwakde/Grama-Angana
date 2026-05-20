import { supabaseAdmin } from '../config/supabase.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const keyholderController = {
  today: asyncHandler(async (req, res) => {
    const { hallId } = req.params;
    const today = new Date().toISOString().split('T')[0];

    const { data, error } = await supabaseAdmin
      .from('keyholders')
      .select('*, user:users(id,name,phone,avatar_url)')
      .eq('hall_id', hallId)
      .lte('active_from', today)
      .or(`active_until.is.null,active_until.gte.${today}`)
      .order('active_from', { ascending: false })
      .limit(1)
      .single();

    if (error || !data) return res.status(404).json({ success: false, error: 'No key holder assigned for today' });
    res.json({ success: true, data });
  }),

  byDate: asyncHandler(async (req, res) => {
    const { hallId, date } = req.params;

    const { data, error } = await supabaseAdmin
      .from('keyholders')
      .select('*, user:users(id,name,phone,avatar_url)')
      .eq('hall_id', hallId)
      .lte('active_from', date)
      .or(`active_until.is.null,active_until.gte.${date}`)
      .order('active_from', { ascending: false })
      .limit(1)
      .single();

    if (error || !data) return res.status(404).json({ success: false, error: 'No key holder assigned for this date' });
    res.json({ success: true, data });
  }),

  assign: asyncHandler(async (req, res) => {
    const { user_id, hall_id, active_from, active_until } = req.body;
    const { data, error } = await supabaseAdmin
      .from('keyholders')
      .insert({ user_id, hall_id, active_from, active_until })
      .select('*, user:users(name,phone)')
      .single();
    if (error) throw error;
    res.status(201).json({ success: true, data });
  }),

  list: asyncHandler(async (req, res) => {
    const { hall_id } = req.query;
    let query = supabaseAdmin
      .from('keyholders')
      .select('*, user:users(name,phone,avatar_url), hall:halls(name,village)')
      .order('active_from', { ascending: false });
    if (hall_id) query = query.eq('hall_id', hall_id);
    const { data, error } = await query;
    if (error) throw error;
    res.json({ success: true, data });
  }),
};
