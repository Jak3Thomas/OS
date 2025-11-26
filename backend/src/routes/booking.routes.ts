import { Router } from 'express';
import {
  getBookings,
  getBookingById,
  createBooking,
  updateBooking,
  assignTable,
  deleteBooking,
} from '../controllers/booking.controller';
import { authenticateToken } from '../middleware/auth';

const router = Router();

router.get('/', getBookings);
router.get('/:id', getBookingById);
router.post('/', createBooking);
router.put('/:id', authenticateToken, updateBooking);
router.post('/:id/assign-table', authenticateToken, assignTable);
router.delete('/:id', authenticateToken, deleteBooking);

export default router;
