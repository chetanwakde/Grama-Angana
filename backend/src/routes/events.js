import express from 'express';
import { eventController } from '../controllers/eventController.js';
import { authenticate } from '../middleware/auth.js';
import { validate, schemas } from '../middleware/validate.js';
import { adminOrKeyholder } from '../middleware/roleGuard.js';

const router = express.Router();

router.use(authenticate);

router.get('/', eventController.list);
router.get('/:id', eventController.getById);

// Admin/Keyholder only
router.post('/', adminOrKeyholder, validate(schemas.createEvent), eventController.create);
router.delete('/:id', adminOrKeyholder, eventController.archive);

export default router;
