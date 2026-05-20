import express from 'express';
import { pushController } from '../controllers/pushController.js';
import { authenticate } from '../middleware/auth.js';
import { validate, schemas } from '../middleware/validate.js';

const router = express.Router();

router.use(authenticate);

router.post('/subscribe', validate(schemas.pushSubscribe), pushController.subscribe);
router.delete('/unsubscribe', pushController.unsubscribe);
router.get('/notifications', pushController.getNotifications);
router.patch('/notifications/:id/read', pushController.markRead);

export default router;
