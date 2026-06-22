import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import {
  getCurrentUser,
  markNotificationRead,
  markAllNotificationsRead,
} from '../controllers/userController.js';

const router = express.Router();

router.get('/me', protect, getCurrentUser);
router.put('/notifications/:id/read', protect, markNotificationRead);
router.put('/notifications/read-all', protect, markAllNotificationsRead);

export default router;
