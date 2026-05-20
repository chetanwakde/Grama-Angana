import { z } from 'zod';

/**
 * validate(schema) — validates req.body against a Zod schema
 * Throws ZodError which is caught by global errorHandler
 */
export const validate = (schema) => (req, res, next) => {
  req.body = schema.parse(req.body);
  next();
};

// ─── Shared Schemas ──────────────────────────────────────────────────────────

export const schemas = {
  register: z.object({
    email: z.string().email(),
    password: z.string().min(6),
    name: z.string().min(2),
    phone: z.string().optional(),
  }),

  login: z.object({
    email: z.string().email(),
    password: z.string(),
  }),

  createBooking: z.object({
    hall_id: z.string().uuid(),
    event_name: z.string().min(3).max(100),
    purpose: z.string().max(500).optional(),
    attendee_count: z.number().int().positive().max(5000).optional().default(50),
    start_time: z.string().datetime(),
    end_time: z.string().datetime(),
  }).refine((d) => new Date(d.end_time) > new Date(d.start_time), {
    message: 'end_time must be after start_time',
  }),

  aiParseBooking: z.object({
    query: z.string().min(3).max(500),
    hall_id: z.string().uuid().optional(),
    lang: z.enum(['en', 'kn']).default('en'),
  }),

  createMaintenance: z.object({
    hall_id: z.string().uuid(),
    title: z.string().min(3).max(100),
    description: z.string().max(500).optional(),
    estimated_cost: z.number().positive(),
    photo_url: z.string().url().optional(),
  }),

  pledge: z.object({
    amount: z.number().positive().max(100000),
  }),

  createEvent: z.object({
    hall_id: z.string().uuid().optional(),
    title: z.string().min(3).max(150),
    description: z.string().max(1000).optional(),
    organiser: z.string().max(100).optional(),
    event_date: z.string().datetime(),
    end_date: z.string().datetime().optional(),
  }),

  assignKeyholder: z.object({
    user_id: z.string().uuid(),
    hall_id: z.string().uuid(),
    active_from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    active_until: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  }),

  pushSubscribe: z.object({
    endpoint: z.string().url(),
    keys: z.object({
      p256dh: z.string(),
      auth: z.string(),
    }),
  }),

  rejectBooking: z.object({
    rejection_reason: z.string().min(5).max(300),
  }),
};
