import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import {
  createShoppingItem,
  deleteShoppingItem,
  getShoppingList,
  updateShoppingItem,
} from '../controllers/shoppingList.controller.js';

const router = Router();
router.use(requireAuth);

router.get('/', getShoppingList);
router.post('/', createShoppingItem);
router.patch('/:id', updateShoppingItem);
router.delete('/:id', deleteShoppingItem);

export default router;
