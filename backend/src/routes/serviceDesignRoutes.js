import { Router } from 'express';
import { body } from 'express-validator';
import {
  listAdminServiceDesigns,
  createServiceDesign,
  updateServiceDesign,
  deleteServiceDesign,
} from '../controllers/serviceDesignController.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { createMemoryImageUpload } from '../middleware/upload.js';
import { handleValidation } from '../middleware/validate.js';

const router = Router();
const uploadDesignMemory = createMemoryImageUpload(1);

router.use(authenticate, authorize('admin', 'staff'));

router.get('/', listAdminServiceDesigns);

router.post(
  '/',
  uploadDesignMemory.single('image'),
  [
    body('service_id').isInt({ min: 1 }).withMessage('Valid service is required'),
    body('design_name').trim().notEmpty().withMessage('Design name is required'),
    body('category').trim().notEmpty().withMessage('Category is required'),
    body('description').trim().notEmpty().withMessage('Description is required'),
  ],
  handleValidation,
  createServiceDesign
);

router.put(
  '/:id',
  uploadDesignMemory.single('image'),
  updateServiceDesign
);

router.delete('/:id', deleteServiceDesign);

export default router;
