import { Router } from 'express';
import { aiController } from '../controllers/aiController.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.use(authenticate);
router.post('/chat', aiController.chat);
router.post('/parse-booking', aiController.parseBooking);

export default router;
