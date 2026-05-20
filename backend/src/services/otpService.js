import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { supabaseAdmin } from '../config/supabase.js';
import { emailService } from './emailService.js';
import { OTP_EXPIRY_MINUTES, OTP_LENGTH } from '../utils/constants.js';

export const otpService = {
  generateOtp() {
    return crypto.randomInt(10 ** (OTP_LENGTH - 1), 10 ** OTP_LENGTH).toString();
  },

  async sendOtp(email, name, phone) {
    const otp = this.generateOtp();
    const hash = await bcrypt.hash(otp, 10);
    const expiresAt = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000).toISOString();

    const upsertData = { 
      email, 
      otp_hash: hash, 
      otp_expires_at: expiresAt 
    };
    
    // Only update name and phone if they are provided (Sign Up mode)
    if (name) upsertData.name = name;
    if (phone) upsertData.phone = phone;
    // Set a default name if it's a first-time login without a name provided
    if (!name && !upsertData.name) upsertData.name = email.split('@')[0];

    const { error } = await supabaseAdmin
      .from('users')
      .upsert(upsertData, { onConflict: 'email' });

    if (error) {
      console.error('Supabase Upsert Error:', error);
      throw Object.assign(new Error('Failed to store OTP'), { status: 500 });
    }

    if (process.env.NODE_ENV === 'development') {
      console.log(`\x1b[33m[DEV] OTP for ${email}: ${otp}\x1b[0m`);
    }

    try {
      await emailService.sendOtpEmail(email, otp);
    } catch (err) {
      if (process.env.NODE_ENV === 'production') throw err;
      console.warn('⚠️ SMTP failed, but continuing in dev mode');
    }

    return { message: 'OTP sent to ' + email, dev_otp: process.env.NODE_ENV === 'development' ? otp : undefined };
  },

  async verifyOtp(email, otp) {
    const { data: user, error } = await supabaseAdmin
      .from('users')
      .select('id, email, name, role, otp_hash, otp_expires_at')
      .eq('email', email)
      .single();

    if (error || !user) throw Object.assign(new Error('User not found'), { status: 404 });
    if (!user.otp_hash) throw Object.assign(new Error('No OTP requested'), { status: 400 });
    if (new Date(user.otp_expires_at) < new Date()) {
      throw Object.assign(new Error('OTP expired'), { status: 410 });
    }

    const isDevBypass = process.env.NODE_ENV === 'development' && otp === '123456';
    const valid = isDevBypass || (await bcrypt.compare(otp, user.otp_hash));
    
    if (!valid) throw Object.assign(new Error('Invalid OTP'), { status: 401 });

    // Invalidate OTP after use
    await supabaseAdmin
      .from('users')
      .update({ otp_hash: null, otp_expires_at: null })
      .eq('id', user.id);

    return user;
  },
};
