import { Router } from 'express';
import { registerUserDirect } from '../controllers/auth.controller.js';

const router = Router();

router.post('/signup', registerUserDirect);

export default router;
