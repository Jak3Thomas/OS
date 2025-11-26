import { Router } from 'express';
import {
  getActiveOrders,
  getOrderById,
  createOrder,
  addOrderItems,
  createTicket,
  updateOrderItemStatus,
  completeOrder,
  getOrderByTable,
} from '../controllers/orders.controller';
import { authenticateToken } from '../middleware/auth';

const router = Router();

router.get('/', authenticateToken, getActiveOrders);
router.get('/:id', authenticateToken, getOrderById);
router.get('/table/:tableId', authenticateToken, getOrderByTable);
router.post('/', authenticateToken, createOrder);
router.post('/:orderId/items', authenticateToken, addOrderItems);
router.post('/:orderId/tickets', authenticateToken, createTicket);
router.put('/items/:id/status', authenticateToken, updateOrderItemStatus);
router.post('/:id/complete', authenticateToken, completeOrder);

export default router;
