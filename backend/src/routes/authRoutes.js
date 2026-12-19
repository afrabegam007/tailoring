import { Router } from 'express';
import { body } from 'express-validator';
import { login, getCurrentUser } from '../controllers/authController.js';
import { authenticate } from '../middleware/auth.js';
import { authLimiter } from '../middleware/rateLimit.js';
import { handleValidation } from '../middleware/validate.js';

const router = Router();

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

export default router;
