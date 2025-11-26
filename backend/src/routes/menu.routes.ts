import { Router } from 'express';
import {
  getMenu,
  getMenuByType,
  createCategory,
  updateCategory,
  deleteCategory,
  createMenuItem,
  updateMenuItem,
  deleteMenuItem,
} from '../controllers/menu.controller';
import { authenticateToken, requireRole } from '../middleware/auth';

const router = Router();

// Public routes (for iPad ordering)
router.get('/', getMenu);
router.get('/type/:type', getMenuByType);

// Admin/Manager only routes
router.post('/categories', authenticateToken, requireRole('ADMIN', 'MANAGER'), createCategory);
router.put('/categories/:id', authenticateToken, requireRole('ADMIN', 'MANAGER'), updateCategory);
router.delete('/categories/:id', authenticateToken, requireRole('ADMIN', 'MANAGER'), deleteCategory);

router.post('/items', authenticateToken, requireRole('ADMIN', 'MANAGER'), createMenuItem);
router.put('/items/:id', authenticateToken, requireRole('ADMIN', 'MANAGER'), updateMenuItem);
router.delete('/items/:id', authenticateToken, requireRole('ADMIN', 'MANAGER'), deleteMenuItem);

export default router;
