import { Router } from 'express';
import healthRoutes from './health.routes.js';

const router = Router();

router.use('/health', healthRoutes);

// Future Phase 2 API routes (Supabase integration pending):
// router.use('/recipes', recipeRoutes);
// router.use('/meal-plans', mealPlanRoutes);
// router.use('/shopping-list', shoppingListRoutes);
// router.use('/auth', authRoutes);

export default router;
