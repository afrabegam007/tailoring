import { Router } from 'express';
import { body } from 'express-validator';
import {
  listGallery,
  createGalleryItem,
  updateGalleryItem,
  deleteGalleryItem,
  checkCloudinaryHealth,
} from '../controllers/galleryController.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { createMemoryImageUpload } from '../middleware/upload.js';
import { handleValidation } from '../middleware/validate.js';

const router = Router();
const uploadGalleryMemory = createMemoryImageUpload(1);

// Public: retrieve gallery images from PostgreSQL
router.get('/', listGallery);

// Admin: verify Cloudinary connection
router.get('/cloudinary-health', authenticate, authorize('admin', 'staff'), checkCloudinaryHealth);

// Admin: upload image to Cloudinary & store metadata in PostgreSQL
router.post(
  '/',
  authenticate,
  authorize('admin', 'staff'),
  uploadGalleryMemory.single('image'),
  [
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('category').trim().notEmpty().withMessage('Category is required'),
  ],
  handleValidation,
  createGalleryItem
);

// Admin: update gallery item (optionally replacing image on Cloudinary)
router.put(
  '/:id',
  authenticate,
  authorize('admin', 'staff'),
  uploadGalleryMemory.single('image'),
  updateGalleryItem
);

// Admin: delete gallery item from PostgreSQL and Cloudinary
router.delete('/:id', authenticate, authorize('admin'), deleteGalleryItem);

export default router;
