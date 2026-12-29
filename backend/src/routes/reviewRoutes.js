import { Router } from 'express';
import { body } from 'express-validator';
import {
  listPublicReviews,
  createReview,
  listAdminReviews,
  updateReviewStatus,
  deleteReview,
} from '../controllers/reviewController.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { submissionLimiter } from '../middleware/rateLimit.js';
import { handleValidation } from '../middleware/validate.js';

export const publicReviewRouter = Router();

publicReviewRouter.get('/', listPublicReviews);

publicReviewRouter.post(
  '/',
  submissionLimiter,
  [
    body('customer_name')
      .trim()
      .notEmpty()
      .withMessage('Customer name is required')
      .isLength({ max: 120 })
      .withMessage('Customer name must be under 120 characters'),
    body('rating')
      .isInt({ min: 1, max: 5 })
      .withMessage('Rating must be between 1 and 5'),
    body('review_title')
      .optional({ checkFalsy: true })
      .trim()
      .isLength({ max: 180 })
      .withMessage('Review title must be under 180 characters'),
    body('review_text')
      .trim()
      .notEmpty()
      .withMessage('Written review is required')
      .isLength({ max: 2000 })
      .withMessage('Written review must be under 2000 characters'),
  ],
  handleValidation,
  createReview
);

export const adminReviewRouter = Router();

adminReviewRouter.use(authenticate, authorize('admin', 'staff'));

adminReviewRouter.get('/', listAdminReviews);

adminReviewRouter.patch(
  '/:id/status',
  [
    body('status')
      .optional()
      .isIn(['pending', 'approved', 'rejected'])
      .withMessage('Status must be pending, approved, or rejected'),
    body('is_featured').optional().isBoolean().withMessage('Featured must be true or false'),
  ],
  handleValidation,
  updateReviewStatus
);

adminReviewRouter.delete('/:id', deleteReview);
