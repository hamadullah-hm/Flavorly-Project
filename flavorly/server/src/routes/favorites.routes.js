import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import {
  addFavorite,
  getFavorites,
  removeFavorite,
} from '../controllers/favorites.controller.js';

const router = Router();
router.use(requireAuth);

router.get('/', getFavorites);
router.post('/', addFavorite);
router.delete('/:recipeId', removeFavorite);

export default router;
