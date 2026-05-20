import express from 'express';
import { hallController } from '../controllers/hallController.js';
import { authenticate } from '../middleware/auth.js';
import { adminOnly } from '../middleware/roleGuard.js';

const router = express.Router();

router.use(authenticate);

router.get('/', hallController.list);
router.get('/:id', hallController.getById);

// Admin only
router.post('/', adminOnly, hallController.create);

export default router;
