import { Router } from 'express';
import {
  getFloorPlans,
  getActiveFloorPlan,
  getFloorPlanById,
  createFloorPlan,
  updateFloorPlan,
  deleteFloorPlan,
  getPresets,
  savePreset,
  deletePreset,
} from '../controllers/floorPlan.controller';
import { authenticateToken } from '../middleware/auth';

const router = Router();

router.get('/', authenticateToken, getFloorPlans);
router.get('/active', getActiveFloorPlan);
router.get('/presets', authenticateToken, getPresets);
router.post('/presets', authenticateToken, savePreset);
router.delete('/presets/:id', authenticateToken, deletePreset);
router.get('/:id', authenticateToken, getFloorPlanById);
router.post('/', authenticateToken, createFloorPlan);
router.put('/:id', authenticateToken, updateFloorPlan);
router.delete('/:id', authenticateToken, deleteFloorPlan);

export default router;
