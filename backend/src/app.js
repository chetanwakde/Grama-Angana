import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import { env } from './config/env.js';
import { errorHandler } from './middleware/errorHandler.js';
import { rateLimiter } from './middleware/rateLimiter.js';

// Routes
import authRoutes from './routes/auth.js';
import hallRoutes from './routes/halls.js';
import bookingRoutes from './routes/bookings.js';
import calendarRoutes from './routes/calendar.js';
import maintenanceRoutes from './routes/maintenance.js';
import eventRoutes from './routes/events.js';
import keyholderRoutes from './routes/keyholder.js';
import pushRoutes from './routes/push.js';
import aiRoutes from './routes/ai.js';

const app = express();

// Security & Middleware
app.use(helmet());
app.use(cors()); // Allow all for deployment debugging
app.use(compression());
app.use(morgan(env.NODE_ENV === 'production' ? 'combined' : 'dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
// app.use(rateLimiter); // Disabled for debugging

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/halls', hallRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/calendar', calendarRoutes);
app.use('/api/maintenance', maintenanceRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/keyholders', keyholderRoutes);
app.use('/api/push', pushRoutes);
app.use('/api/ai', aiRoutes);

// Health Check
app.get('/health', (req, res) => res.json({ status: 'healthy', timestamp: new Date() }));

// Error Handling
app.use(errorHandler);

export default app;
