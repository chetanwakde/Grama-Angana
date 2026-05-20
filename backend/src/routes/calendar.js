import express from 'express';
import { calendarController } from '../controllers/calendarController.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

router.use(authenticate);

router.get('/:hallId/:year/:month', calendarController.monthly);
router.get('/:hallId/week', calendarController.week);

export default router;
