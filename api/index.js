// Vercel Serverless Function Entry Point
// Using dynamic import to handle ESM correctly in serverless context
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { createClient } from '@supabase/supabase-js';
import { z } from 'zod';

const app = express();

// Middleware
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors());
app.use(compression());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Supabase Client
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  { auth: { autoRefreshToken: false, persistSession: false } }
);

// JWT Helper
const generateToken = (user) => jwt.sign(
  { sub: user.id, role: user.role, email: user.email },
  process.env.JWT_SECRET,
  { expiresIn: '30d' }
);

// Auth Middleware
const authenticate = async (req, res, next) => {
  const auth = req.headers.authorization;
  if (!auth?.startsWith('Bearer ')) return res.status(401).json({ success: false, error: 'No token' });
  try {
    const payload = jwt.verify(auth.split(' ')[1], process.env.JWT_SECRET);
    const { data: user } = await supabase.from('users').select('id, email, name, role').eq('id', payload.sub).single();
    if (!user) return res.status(401).json({ success: false, error: 'User not found' });
    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ success: false, error: 'Invalid token' });
  }
};

// ─── AUTH ROUTES ────────────────────────────────────────────────────────────
app.post('/api/auth/register', async (req, res) => {
  try {
    const { email, password, name, phone } = req.body;
    if (!email || !password || !name) return res.status(400).json({ success: false, error: 'Email, password and name are required' });
    if (password.length < 6) return res.status(400).json({ success: false, error: 'Password must be at least 6 characters' });

    const { data: existing } = await supabase.from('users').select('id').eq('email', email).single();
    if (existing) return res.status(400).json({ success: false, error: 'Email already registered' });

    const password_hash = await bcrypt.hash(password, 10);
    const { data: user, error } = await supabase.from('users').insert({ email, password_hash, name, phone, role: 'resident' }).select('id, email, name, role, phone').single();
    if (error) { console.error('Register DB Error:', error); return res.status(500).json({ success: false, error: error.message }); }

    const token = generateToken(user);
    res.status(201).json({ success: true, user, token });
  } catch (err) {
    console.error('Register Error:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const { data: user, error } = await supabase.from('users').select('*').eq('email', email).single();
    if (error || !user) return res.status(401).json({ success: false, error: 'User not found. Please sign up first.' });
    const isValid = await bcrypt.compare(password, user.password_hash || '');
    if (!isValid) return res.status(401).json({ success: false, error: 'Incorrect password' });
    const token = generateToken(user);
    delete user.password_hash;
    res.json({ success: true, user, token });
  } catch (err) {
    console.error('Login Error:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

app.get('/api/auth/me', authenticate, async (req, res) => {
  const { data: user } = await supabase.from('users').select('id, email, name, role, phone').eq('id', req.user.id).single();
  res.json({ success: true, user });
});

// ─── BOOKINGS ────────────────────────────────────────────────────────────────
app.get('/api/bookings', authenticate, async (req, res) => {
  const { data, error } = await supabase.from('bookings').select('*, users(name, email)').order('date', { ascending: true });
  if (error) return res.status(500).json({ success: false, error: error.message });
  res.json({ success: true, data });
});

app.post('/api/bookings', authenticate, async (req, res) => {
  try {
    const { hall_id, date, start_time, end_time, purpose, attendees } = req.body;
    const { data, error } = await supabase.from('bookings').insert({ hall_id, date, start_time, end_time, purpose, attendees, user_id: req.user.id, status: 'pending' }).select().single();
    if (error) return res.status(500).json({ success: false, error: error.message });
    res.status(201).json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.patch('/api/bookings/:id', authenticate, async (req, res) => {
  const { data, error } = await supabase.from('bookings').update(req.body).eq('id', req.params.id).select().single();
  if (error) return res.status(500).json({ success: false, error: error.message });
  res.json({ success: true, data });
});

app.delete('/api/bookings/:id', authenticate, async (req, res) => {
  const { error } = await supabase.from('bookings').delete().eq('id', req.params.id);
  if (error) return res.status(500).json({ success: false, error: error.message });
  res.json({ success: true });
});

// ─── CALENDAR ───────────────────────────────────────────────────────────────
app.get('/api/calendar', async (req, res) => {
  const { data, error } = await supabase.from('bookings').select('date, start_time, end_time, purpose, status, users(name)').eq('status', 'approved');
  if (error) return res.status(500).json({ success: false, error: error.message });
  res.json({ success: true, data });
});

// ─── HALLS ───────────────────────────────────────────────────────────────────
app.get('/api/halls', async (req, res) => {
  const { data, error } = await supabase.from('halls').select('*');
  if (error) return res.status(500).json({ success: false, error: error.message });
  res.json({ success: true, data });
});

// ─── MAINTENANCE ─────────────────────────────────────────────────────────────
app.get('/api/maintenance', async (req, res) => {
  const { data, error } = await supabase.from('maintenance_jar').select('*').order('created_at', { ascending: false });
  if (error) return res.status(500).json({ success: false, error: error.message });
  res.json({ success: true, data });
});

app.post('/api/maintenance/pledge', authenticate, async (req, res) => {
  try {
    const { jar_id, amount } = req.body;
    const { data: jar } = await supabase.from('maintenance_jar').select('*').eq('id', jar_id).single();
    if (!jar) return res.status(404).json({ success: false, error: 'Jar not found' });
    const currentPledged = jar.pledged || jar.pledged_amount || 0;
    const { data, error } = await supabase.from('maintenance_jar').update({ pledged: currentPledged + amount }).eq('id', jar_id).select().single();
    if (error) return res.status(500).json({ success: false, error: error.message });
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ─── EVENTS ──────────────────────────────────────────────────────────────────
app.get('/api/events', async (req, res) => {
  const { data, error } = await supabase.from('events').select('*').order('date', { ascending: true });
  if (error) return res.status(500).json({ success: false, error: error.message });
  res.json({ success: true, data });
});

app.post('/api/events', authenticate, async (req, res) => {
  try {
    const { data, error } = await supabase.from('events').insert({ ...req.body, user_id: req.user.id }).select().single();
    if (error) return res.status(500).json({ success: false, error: error.message });
    res.status(201).json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ─── AI ──────────────────────────────────────────────────────────────────────
app.post('/api/ai/chat', authenticate, async (req, res) => {
  try {
    const { GoogleGenerativeAI } = await import('@google/generative-ai');
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    const { message } = req.body;
    const result = await model.generateContent(`You are Grama-Angana's helpful AI assistant for a village community space. Answer in a friendly, helpful way. User asks: ${message}`);
    res.json({ success: true, reply: result.response.text() });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ─── KEYHOLDERS ──────────────────────────────────────────────────────────────
app.get('/api/keyholders', async (req, res) => {
  const { data, error } = await supabase.from('keyholders').select('*');
  if (error) return res.status(500).json({ success: false, error: error.message });
  res.json({ success: true, data });
});

// ─── HEALTH ──────────────────────────────────────────────────────────────────
app.get('/api/health', (req, res) => res.json({ status: 'healthy', timestamp: new Date() }));

// ─── ERROR HANDLER ────────────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ success: false, error: err.message || 'Internal server error' });
});

export default app;
