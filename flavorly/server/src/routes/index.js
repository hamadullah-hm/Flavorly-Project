import { Router } from 'express';
import healthRoutes from './health.routes.js';
import favoritesRoutes from './favorites.routes.js';
import mealPlansRoutes from './mealPlans.routes.js';
import shoppingListRoutes from './shoppingList.routes.js';
import profileRoutes from './profile.routes.js';
import aiRoutes from './ai.routes.js';
import authRoutes from './auth.routes.js';

const router = Router();

router.use('/health', healthRoutes);
router.use('/favorites', favoritesRoutes);
router.use('/meal-plans', mealPlansRoutes);
router.use('/shopping-list', shoppingListRoutes);
router.use('/profile', profileRoutes);
router.use('/ai', aiRoutes);
router.use('/auth', authRoutes);

export default router;
