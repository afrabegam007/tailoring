import { Router } from 'express';
import { body } from 'express-validator';
import { getDashboardStats } from '../controllers/adminController.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { updateSiteContent } from '../controllers/siteContentController.js';
import { handleValidation } from '../middleware/validate.js';

const router = Router();

router.get('/stats', authenticate, authorize('admin', 'staff'), getDashboardStats);
router.put(
  '/content/:key',
  authenticate,
  authorize('admin'),
  [body('content').isObject().withMessage('Content must be an object')],
  handleValidation,
  updateSiteContent
);

export default router;
