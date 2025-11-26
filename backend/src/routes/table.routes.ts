import { Router } from 'express';
import {
  getTables,
  getTableById,
  createTable,
  updateTable,
  updateTablesBatch,
  deleteTable,
} from '../controllers/table.controller';
import { authenticateToken } from '../middleware/auth';

const router = Router();

router.get('/', getTables);
router.get('/:id', getTableById);
router.post('/', authenticateToken, createTable);
router.put('/batch', authenticateToken, updateTablesBatch);
router.put('/:id', authenticateToken, updateTable);
router.delete('/:id', authenticateToken, deleteTable);

export default router;
