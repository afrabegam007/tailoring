import { Router } from 'express';
import { body } from 'express-validator';
import {
  login, getCurrentUser, requestPasswordReset, resetPassword, changePassword,
  getAdminSetupStatus, createFirstAdmin, createAdminByAdmin,
} from '../controllers/authController.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { authLimiter, passwordResetLimiter } from '../middleware/rateLimit.js';
import { handleValidation } from '../middleware/validate.js';

const router = Router();
const adminAccountValidation = [
  body('name').trim().isLength({ min: 2, max: 120 }).withMessage('Full name must be between 2 and 120 characters'),
  body('email').trim().isEmail().isLength({ max: 180 }).withMessage('Enter a valid email address'),
  body('phone').trim().matches(/^\+?[0-9][0-9 ().-]{6,22}$/).withMessage('Enter a valid phone number'),
  body('password').isLength({ min: 8, max: 128 }).withMessage('Password must be between 8 and 128 characters'),
];

router.get('/setup-status', getAdminSetupStatus);
router.post('/setup', authLimiter, adminAccountValidation, handleValidation, createFirstAdmin);
router.post('/admin-users', authenticate, authorize('admin'), authLimiter, adminAccountValidation, handleValidation, createAdminByAdmin);

router.post(
  '/login',
  authLimiter,
  [
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').isString().notEmpty().withMessage('Password is required'),
  ],
  handleValidation,
  login
);

router.get('/me', authenticate, getCurrentUser);

router.post(
  '/forgot-password',
  passwordResetLimiter,
  [body('email').isEmail().withMessage('Valid email is required')],
  handleValidation,
  requestPasswordReset
);

router.post(
  '/reset-password',
  passwordResetLimiter,
  [
    body('token').isLength({ min: 64, max: 64 }).isHexadecimal().withMessage('Valid reset token is required'),
    body('password').isLength({ min: 12, max: 128 }).withMessage('Password must be between 12 and 128 characters'),
  ],
  handleValidation,
  resetPassword
);

router.post('/change-password', authenticate, authorize('admin'), [
  body('current_password').isString().notEmpty().withMessage('Current password is required'),
  body('password').isLength({ min: 12, max: 128 }).withMessage('Password must be between 12 and 128 characters'),
], handleValidation, changePassword);

export default router;
