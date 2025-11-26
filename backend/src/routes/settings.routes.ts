import { Router } from 'express';
import {
  getDefaultSettings,
  updateDefaultSettings,
  getServiceSettings,
  updateServiceSettings,
  getAvailability,
} from '../controllers/settings.controller';
import { authenticateToken } from '../middleware/auth';

const router = Router();

router.get('/default', authenticateToken, getDefaultSettings);
router.put('/default', authenticateToken, updateDefaultSettings);
router.get('/service', getServiceSettings);
router.put('/service', authenticateToken, updateServiceSettings);
router.get('/availability', getAvailability);

export default router;
