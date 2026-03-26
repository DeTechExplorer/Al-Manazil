import { Router } from 'express';
import { getConversations, getMessages, sendMessage } from '../controllers/messageController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/conversations', protect, getConversations);
router.get('/:leaseId', protect, getMessages);
router.post('/:leaseId', protect, sendMessage);

export default router;