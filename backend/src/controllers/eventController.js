import { supabaseAdmin } from '../config/supabase.js';
import { nlp } from '../ai/nlp.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const eventController = {
  list: asyncHandler(async (req, res) => {
    const { hall_id, upcoming = 'true' } = req.query;
    let query = supabaseAdmin
      .from('events')
      .select('*, creator:users!created_by(name), hall:halls(name,village)')
      .eq('is_archived', false)
      .order('event_date', { ascending: true });

    if (hall_id) query = query.eq('hall_id', hall_id);
    if (upcoming === 'true') query = query.gte('event_date', new Date().toISOString());

    const { data, error } = await query;
    if (error) throw error;
    res.json({ success: true, data });
  }),

  getById: asyncHandler(async (req, res) => {
    const { data, error } = await supabaseAdmin
      .from('events')
      .select('*, creator:users!created_by(name,email), hall:halls(name,village)')
      .eq('id', req.params.id)
      .single();
    if (error || !data) return res.status(404).json({ success: false, error: 'Event not found' });
    res.json({ success: true, data });
  }),

  create: asyncHandler(async (req, res) => {
    const { hall_id, title, description, organiser, event_date, end_date } = req.body;

    // Generate AI summary
    const ai_summary = await nlp.generateEventSummary({ title, description, organiser, event_date });

    const { data, error } = await supabaseAdmin
      .from('events')
      .insert({ hall_id, created_by: req.user.id, title, description, ai_summary, organiser, event_date, end_date })
      .select()
      .single();

    if (error) throw error;
    res.status(201).json({ success: true, data });
  }),

  archive: asyncHandler(async (req, res) => {
    const { data, error } = await supabaseAdmin
      .from('events')
      .update({ is_archived: true })
      .eq('id', req.params.id)
      .select()
      .single();
    if (error || !data) return res.status(404).json({ success: false, error: 'Event not found' });
    res.json({ success: true, data });
  }),
};
