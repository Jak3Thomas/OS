import { Router } from 'express';
import { auth } from '../middleware/auth';
import {
  getActiveShift,
  addOrderToShift,
  endShift,
  getAllShifts,
  getShiftById,
} from '../controllers/shift.controller';

const router = Router();

router.get('/active', auth, getActiveShift);
router.post('/add-order', auth, addOrderToShift);
router.post('/end', auth, endShift);
router.get('/history', auth, getAllShifts);
router.get('/:id', auth, getShiftById);

export default router;
