import { Router } from 'express';
import { body } from 'express-validator';
import {
  createBooking,
  trackBooking,
  listBookings,
  getBookingDetail,
  updateBookingStatus,
  updateBookingDetails,
} from '../controllers/bookingController.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { submissionLimiter } from '../middleware/rateLimit.js';
import { createImageUpload } from '../middleware/upload.js';
import { handleValidation } from '../middleware/validate.js';

const router = Router();
const uploadBookingImages = createImageUpload('bookings');

// Public booking creation & tracking
router.post(
  '/',
  submissionLimiter,
  uploadBookingImages.array('reference_images', 5),
  [
    body('customer_name').trim().notEmpty().withMessage('Customer name is required'),
    body('phone')
      .trim()
      .matches(/^[0-9+\-\s]{8,15}$/)
      .withMessage('Valid phone number is required'),
    body('email').optional({ checkFalsy: true }).isEmail().withMessage('Valid email is required'),
    body('service_id').isInt({ min: 1 }).withMessage('Valid service is required'),
    body('dress_type').trim().notEmpty().withMessage('Dress type is required'),
    body('appointment_date').isISO8601().withMessage('Valid appointment date is required'),
    body('delivery_date').optional({ checkFalsy: true }).isISO8601().withMessage('Valid delivery date is required'),
  ],
  handleValidation,
  createBooking
);

router.get('/track/:referenceNumber', trackBooking);

// Admin routes
router.get('/', authenticate, authorize('admin', 'staff'), listBookings);
router.get('/:id', authenticate, authorize('admin', 'staff'), getBookingDetail);
router.patch(
  '/:id/status',
  authenticate,
  authorize('admin', 'staff'),
  [
    body('status')
      .isIn(['Pending', 'Confirmed', 'In Progress', 'Ready', 'Delivered', 'Cancelled'])
      .withMessage('Invalid status'),
  ],
  handleValidation,
  updateBookingStatus
);
router.patch('/:id', authenticate, authorize('admin', 'staff'), updateBookingDetails);

export default router;
