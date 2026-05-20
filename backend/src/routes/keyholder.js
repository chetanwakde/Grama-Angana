import express from 'express';
import { keyholderController } from '../controllers/keyholderController.js';
import { authenticate } from '../middleware/auth.js';
import { validate, schemas } from '../middleware/validate.js';
import { adminOnly } from '../middleware/roleGuard.js';

const router = express.Router();

router.use(authenticate);

router.get('/:hallId/today', keyholderController.today);
router.get('/:hallId/:date', keyholderController.byDate);
router.get('/', keyholderController.list);

// Admin only
router.post('/', adminOnly, validate(schemas.assignKeyholder), keyholderController.assign);

export default router;
