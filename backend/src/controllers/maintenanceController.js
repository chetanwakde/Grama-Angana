import { supabaseAdmin } from '../config/supabase.js';
import { pushService } from '../services/pushService.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { PLEDGE_MILESTONES } from '../utils/constants.js';

export const maintenanceController = {
  list: asyncHandler(async (req, res) => {
    const { hall_id, status = 'active' } = req.query;
    let query = supabaseAdmin
      .from('maintenance_items')
      .select('*, reporter:users!reported_by(name)')
      .order('urgency_score', { ascending: false });

    if (hall_id) query = query.eq('hall_id', hall_id);
    if (status !== 'all') query = query.eq('status', status);

    const { data, error } = await query;
    if (error) throw error;
    res.json({ success: true, data });
  }),

  create: asyncHandler(async (req, res) => {
    const { hall_id, title, description, estimated_cost, photo_url } = req.body;
    const { data, error } = await supabaseAdmin
      .from('maintenance_items')
      .insert({ hall_id, reported_by: req.user.id, title, description, estimated_cost, photo_url })
      .select()
      .single();
    if (error) throw error;
    res.status(201).json({ success: true, data });
  }),

  pledge: asyncHandler(async (req, res) => {
    const { amount } = req.body;
    const itemId = req.params.id;

    // Fetch current item
    const { data: item, error: fetchErr } = await supabaseAdmin
      .from('maintenance_items')
      .select('*')
      .eq('id', itemId)
      .single();

    if (fetchErr || !item) return res.status(404).json({ success: false, error: 'Item not found' });
    if (item.status !== 'active') return res.status(400).json({ success: false, error: 'Item is not accepting pledges' });

    // Insert pledge
    await supabaseAdmin.from('pledges').insert({ item_id: itemId, user_id: req.user.id, amount });

    const newPledged = parseFloat(item.pledged_amount) + amount;
    const prevPercent = Math.floor((item.pledged_amount / item.estimated_cost) * 100);
    const newPercent = Math.floor((newPledged / item.estimated_cost) * 100);

    const updatePayload = { pledged_amount: newPledged };
    if (newPledged >= item.estimated_cost) {
      updatePayload.status = 'funded';
      updatePayload.funded_at = new Date().toISOString();
    }

    const { data: updated, error: updateErr } = await supabaseAdmin
      .from('maintenance_items')
      .update(updatePayload)
      .eq('id', itemId)
      .select()
      .single();

    if (updateErr) throw updateErr;

    // Notify milestone if crossed
    const crossed = PLEDGE_MILESTONES.filter((m) => prevPercent < m && newPercent >= m);
    for (const milestone of crossed) {
      await pushService.notifyMaintenanceMilestone(updated, milestone).catch(() => {});
    }

    res.json({ success: true, data: updated, milestone_crossed: crossed });
  }),

  update: asyncHandler(async (req, res) => {
    const { data, error } = await supabaseAdmin
      .from('maintenance_items')
      .update(req.body)
      .eq('id', req.params.id)
      .select()
      .single();
    if (error) throw error;
    res.json({ success: true, data });
  }),

  upvote: asyncHandler(async (req, res) => {
    const { data: item } = await supabaseAdmin
      .from('maintenance_items').select('urgency_score').eq('id', req.params.id).single();
    const { data, error } = await supabaseAdmin
      .from('maintenance_items')
      .update({ urgency_score: (item?.urgency_score || 0) + 1 })
      .eq('id', req.params.id).select().single();
    if (error) throw error;
    res.json({ success: true, data });
  }),
};
