import { Router } from 'express';
import {
  getCustomers,
  getCustomerById,
  searchCustomers,
  updateCustomer,
} from '../controllers/customer.controller';
import { authenticateToken } from '../middleware/auth';

const router = Router();

router.get('/', authenticateToken, getCustomers);
router.get('/search', authenticateToken, searchCustomers);
router.get('/:id', authenticateToken, getCustomerById);
router.put('/:id', authenticateToken, updateCustomer);

export default router;
