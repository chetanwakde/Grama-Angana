import { supabaseAdmin } from '../config/supabase.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const hallController = {
  list: asyncHandler(async (req, res) => {
    const { village, district } = req.query;
    let query = supabaseAdmin.from('halls').select('*').order('name');
    if (village) query = query.ilike('village', `%${village}%`);
    if (district) query = query.ilike('district', `%${district}%`);
    const { data, error } = await query;
    if (error) throw error;
    res.json({ success: true, data });
  }),

  getById: asyncHandler(async (req, res) => {
    const { data, error } = await supabaseAdmin
      .from('halls').select('*').eq('id', req.params.id).single();
    if (error || !data) return res.status(404).json({ success: false, error: 'Hall not found' });
    res.json({ success: true, data });
  }),

  create: asyncHandler(async (req, res) => {
    const { data, error } = await supabaseAdmin
      .from('halls').insert(req.body).select().single();
    if (error) throw error;
    res.status(201).json({ success: true, data });
  }),
};
