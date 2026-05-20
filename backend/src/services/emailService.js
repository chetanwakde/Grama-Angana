import nodemailer from 'nodemailer';
import { env } from '../config/env.js';
import { logger } from '../utils/logger.js';

const transporter = nodemailer.createTransport({
  host: env.SMTP_HOST,
  port: parseInt(env.SMTP_PORT, 10),
  secure: false,
  auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
});

export const emailService = {
  async sendOtpEmail(to, otp) {
    try {
      await transporter.sendMail({
        from: env.EMAIL_FROM,
        to,
        subject: 'Your Grama-Angana Login OTP',
        html: `
          <div style="font-family:sans-serif;max-width:480px;margin:auto">
            <h2 style="color:#16a34a">Grama-Angana 🏛️</h2>
            <p>Your one-time password is:</p>
            <h1 style="letter-spacing:8px;color:#1e293b">${otp}</h1>
            <p style="color:#64748b">Valid for 10 minutes. Do not share this code.</p>
          </div>
        `,
      });
    } catch (err) {
      logger.error('Failed to send OTP email', { to, error: err.message });
      throw Object.assign(new Error('Email delivery failed'), { status: 502 });
    }
  },

  async sendBookingNotification(to, { eventName, status, hallName, reason }) {
    const subject =
      status === 'approved'
        ? `✅ Booking Approved — ${eventName}`
        : `❌ Booking Rejected — ${eventName}`;
    const body =
      status === 'approved'
        ? `Your booking for <b>${eventName}</b> at <b>${hallName}</b> has been <b>approved</b>.`
        : `Your booking for <b>${eventName}</b> was rejected. Reason: ${reason || 'Not specified'}.`;
    await transporter.sendMail({
      from: env.EMAIL_FROM,
      to,
      subject,
      html: `<div style="font-family:sans-serif">${body}</div>`,
    });
  },
};
