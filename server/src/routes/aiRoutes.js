import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { insights, chat } from '../controllers/aiController.js';

const router = Router();
const aiLimiter = rateLimit({ windowMs: 60 * 1000, limit: 10, standardHeaders: 'draft-8', legacyHeaders: false, message: { success: false, message: 'Too many AI requests. Please wait a minute.' } });
router.use(aiLimiter);
router.post('/insights', insights);
router.post('/chat', chat);
export default router;
