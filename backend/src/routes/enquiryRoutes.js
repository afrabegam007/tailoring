import { Router } from 'express';
import { body } from 'express-validator';
import { createEnquiry, listEnquiries, updateEnquiry } from '../controllers/enquiryController.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { submissionLimiter } from '../middleware/rateLimit.js';
import { handleValidation } from '../middleware/validate.js';

const router = Router();

router.post(
  '/',
  submissionLimiter,
  [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('phone')
      .trim()
      .matches(/^[0-9+\-\s]{8,15}$/)
      .withMessage('Valid phone number is required'),
    body('email').optional({ checkFalsy: true }).isEmail().withMessage('Valid email is required'),
    body('message').trim().notEmpty().withMessage('Message is required'),
  ],
  handleValidation,
  createEnquiry
);

router.get('/', authenticate, authorize('admin', 'staff'), listEnquiries);
router.patch('/:id', authenticate, authorize('admin', 'staff'), updateEnquiry);

export default router;
