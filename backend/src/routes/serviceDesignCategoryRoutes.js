import { Router } from 'express';
import { body } from 'express-validator';
import {
  listDesignCategories,
  createDesignCategory,
  updateDesignCategory,
  deleteDesignCategory,
} from '../controllers/serviceDesignCategoryController.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { handleValidation } from '../middleware/validate.js';

const router = Router();
router.use(authenticate, authorize('admin', 'staff'));
router.get('/', listDesignCategories);
router.post('/', authorize('admin'), [
  body('service_id').isInt({ min: 1 }).withMessage('Valid service is required'),
  body('name').trim().notEmpty().isLength({ max: 100 }).withMessage('Filter name is required and must be under 100 characters'),
  body('sort_order').optional().isInt({ min: 0 }).withMessage('Sort order must be a non-negative integer'),
], handleValidation, createDesignCategory);
router.put('/:id', authorize('admin'), [
  body('name').optional().trim().notEmpty().isLength({ max: 100 }).withMessage('Filter name must be under 100 characters'),
  body('sort_order').optional().isInt({ min: 0 }).withMessage('Sort order must be a non-negative integer'),
], handleValidation, updateDesignCategory);
router.delete('/:id', authorize('admin'), deleteDesignCategory);

export default router;
