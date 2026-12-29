import { Router } from 'express';
import { getPublicContent } from '../controllers/siteContentController.js';

const router = Router();
router.get('/:key', getPublicContent);

export default router;
