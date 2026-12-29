import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { chatWithChef } from '../controllers/ai.controller.js';

const router = Router();

const aiChatLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    status: 'error',
    message: 'Too many AI Chef requests. Please wait a few minutes and try again.',
  },
});

router.post('/chat', aiChatLimiter, chatWithChef);

export default router;
