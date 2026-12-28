import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import {
  deleteMealPlan,
  getMealPlans,
  upsertMealPlan,
} from '../controllers/mealPlans.controller.js';

const router = Router();
router.use(requireAuth);

router.get('/', getMealPlans);
router.put('/', upsertMealPlan);
router.delete('/:dayOfWeek/:mealType', deleteMealPlan);

export default router;
