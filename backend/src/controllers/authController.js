import bcrypt from 'bcryptjs';
import { supabaseAdmin } from '../config/supabase.js';
import { generateToken } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const authController = {
  register: asyncHandler(async (req, res) => {
    const { email, password, name, phone } = req.body;

    try {
      // Check if user exists
      const { data: existing } = await supabaseAdmin
        .from('users')
        .select('id')
        .eq('email', email)
        .single();
        
      if (existing) {
        return res.status(400).json({ success: false, error: 'Email already registered' });
      }

      const password_hash = await bcrypt.hash(password, 10);

      const { data: user, error } = await supabaseAdmin
        .from('users')
        .insert({ 
          email, 
          password_hash, 
          name, 
          phone, 
          role: 'resident' 
        })
        .select('id, email, name, role, phone')
        .single();

      if (error) {
        console.error('Supabase Insert Error:', error);
        return res.status(500).json({ success: false, error: error.message || 'Database error during registration' });
      }

      const token = generateToken(user);
      res.status(201).json({ success: true, user, token });
    } catch (err) {
      console.error('Registration Catch Error:', err);
      res.status(500).json({ success: false, error: 'Server error during registration' });
    }
  }),

  login: asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    try {
      const { data: user, error } = await supabaseAdmin
        .from('users')
        .select('*')
        .eq('email', email)
        .single();

      if (error || !user) {
        return res.status(401).json({ success: false, error: 'User not found. Please sign up first.' });
      }

      const isValid = await bcrypt.compare(password, user.password_hash || '');
      if (!isValid) {
        return res.status(401).json({ success: false, error: 'Incorrect password' });
      }

      const token = generateToken(user);
      delete user.password_hash;
      
      res.json({ success: true, user, token });
    } catch (err) {
      console.error('Login Error:', err);
      res.status(500).json({ success: false, error: 'Server error during login' });
    }
  }),

  me: asyncHandler(async (req, res) => {
    const { data: user, error } = await supabaseAdmin
      .from('users')
      .select('id, email, name, role, phone')
      .eq('id', req.user.id)
      .single();
      
    if (error || !user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }
    
    res.json({ success: true, user });
  }),

  logout: asyncHandler(async (req, res) => {
    res.json({ success: true, message: 'Logged out successfully' });
  })
};
