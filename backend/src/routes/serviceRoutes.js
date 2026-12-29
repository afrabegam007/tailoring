import { Router } from 'express';
import { body } from 'express-validator';
import {
  listServices,
  createService,
  updateService,
  updateServicePricing,
  deleteService,
} from '../controllers/serviceController.js';
import { getServiceWithDesigns } from '../controllers/serviceDesignController.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { createMemoryImageUpload } from '../middleware/upload.js';
import { handleValidation } from '../middleware/validate.js';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

const router = Router();
const uploadServiceImage = createMemoryImageUpload(1);

function optionalAuth(req, _res, next) {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    try {
      req.user = jwt.verify(authHeader.slice(7).trim(), env.jwtSecret);
    } catch {
      // Ignore invalid optional token for public GET
    }
  }
  next();
}

router.get('/', optionalAuth, listServices);
router.get('/:slugOrId', getServiceWithDesigns);

router.post(
  '/',
  authenticate,
  authorize('admin'),
  uploadServiceImage.single('image'),
  [
    body('title').trim().notEmpty().withMessage('Service title is required'),
    body('category').trim().notEmpty().withMessage('Category is required'),
    body('description').trim().notEmpty().withMessage('Description is required'),
    body('slug').optional({ checkFalsy: true }).isLength({ min: 2, max: 120 }).withMessage('Slug must be between 2 and 120 characters'),
  ],
  handleValidation,
  createService
);

router.put(
  '/:id',
  authenticate,
  authorize('admin'),
  uploadServiceImage.single('image'),
  [
    body('title').optional().trim().notEmpty().withMessage('Title cannot be empty'),
    body('category').optional().trim().notEmpty().withMessage('Category cannot be empty'),
    body('description').optional().trim().notEmpty().withMessage('Description cannot be empty'),
    body('slug').optional({ checkFalsy: true }).isLength({ min: 2, max: 120 }).withMessage('Slug must be between 2 and 120 characters'),
  ],
  handleValidation,
  updateService
);

router.patch(
  '/:id/pricing',
  authenticate,
  authorize('admin'),
  [
    body('starting_price')
      .optional({ nullable: true, checkFalsy: true })
      .isFloat({ min: 0 })
      .withMessage('Starting price must be a non-negative number'),
  ],
  handleValidation,
  updateServicePricing
);

router.delete('/:id', authenticate, authorize('admin'), deleteService);

export default router;
