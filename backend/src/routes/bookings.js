import express from 'express';
import { bookingController } from '../controllers/bookingController.js';
import { authenticate } from '../middleware/auth.js';
import { validate, schemas } from '../middleware/validate.js';
import { adminOrKeyholder } from '../middleware/roleGuard.js';

const router = express.Router();

router.use(authenticate);

router.get('/', bookingController.list);
router.post('/', validate(schemas.createBooking), bookingController.create);
router.get('/:id', bookingController.getById);
router.delete('/:id', bookingController.cancel);

// Admin/Keyholder only
router.patch('/:id/approve', adminOrKeyholder, bookingController.approve);
router.patch('/:id/reject', adminOrKeyholder, validate(schemas.rejectBooking), bookingController.reject);

// AI parse
router.post('/ai-parse', validate(schemas.aiParseBooking), bookingController.aiParse);

export default router;
