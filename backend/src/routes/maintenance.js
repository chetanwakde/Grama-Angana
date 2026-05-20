import express from 'express';
import { maintenanceController } from '../controllers/maintenanceController.js';
import { authenticate } from '../middleware/auth.js';
import { validate, schemas } from '../middleware/validate.js';
import { adminOrKeyholder } from '../middleware/roleGuard.js';

const router = express.Router();

router.use(authenticate);

router.get('/', maintenanceController.list);
router.post('/', validate(schemas.createMaintenance), maintenanceController.create);
router.post('/:id/pledge', validate(schemas.pledge), maintenanceController.pledge);
router.patch('/:id/upvote', maintenanceController.upvote);

// Admin only
router.patch('/:id', adminOrKeyholder, maintenanceController.update);

export default router;
