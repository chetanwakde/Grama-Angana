import { GoogleGenerativeAI } from '@google/generative-ai';
import { env } from '../config/env.js';
import { PROMPTS } from './prompts.js';
import { fallbackParser } from './fallback.js';
import { logger } from '../utils/logger.js';

const genAI = new GoogleGenerativeAI(env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

const withTimeout = (promise, ms) =>
  Promise.race([promise, new Promise((_, reject) => setTimeout(() => reject(new Error('AI_TIMEOUT')), ms))]);

export const nlp = {
  async parseBookingIntent(query, lang = 'en') {
    try {
      const prompt = PROMPTS.bookingIntent(query, lang);
      const result = await withTimeout(model.generateContent(prompt), 3000);
      const text = result.response.text().trim();
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (!jsonMatch) throw new Error('No JSON in response');
      return JSON.parse(jsonMatch[0]);
    } catch (err) {
      if (err.message === 'AI_TIMEOUT') {
        logger.warn('Gemini timeout — using fallback parser');
      } else {
        logger.warn('Gemini error', { error: err.message });
      }
      return fallbackParser.parseBookingIntent(query);
    }
  },

  async generateEventSummary(event) {
    try {
      const prompt = PROMPTS.eventSummary(event);
      const result = await withTimeout(model.generateContent(prompt), 3000);
      return result.response.text().trim();
    } catch {
      return `${event.title} — ${event.organiser || 'Community'} event on ${new Date(event.event_date).toLocaleDateString('en-IN')}.`;
    }
  },

  async rankMaintenanceItems(items) {
    if (!items?.length) return items;
    try {
      const prompt = PROMPTS.maintenancePriority(items);
      const result = await withTimeout(model.generateContent(prompt), 3000);
      const text = result.response.text().trim();
      const ids = JSON.parse(text.match(/\[[\s\S]*\]/)[0]);
      return ids.map((id) => items.find((i) => i.id === id)).filter(Boolean);
    } catch {
      return items.sort((a, b) => b.urgency_score - a.urgency_score);
    }
  },

  async translateMessage(text, targetLang) {
    if (targetLang === 'en') return text;
    try {
      const prompt = `Translate this to ${targetLang === 'kn' ? 'Kannada' : 'Hindi'} (keep it simple for rural users): "${text}". Reply with ONLY the translation.`;
      const result = await withTimeout(model.generateContent(prompt), 3000);
      return result.response.text().trim();
    } catch {
      return text; // fallback to original
    }
  },
};
