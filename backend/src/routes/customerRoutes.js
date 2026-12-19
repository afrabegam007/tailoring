import { Router } from 'express';
import { listCustomers, getCustomerDetail, updateCustomer } from '../controllers/customerController.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = Router();

router.use(authenticate, authorize('admin', 'staff'));

router.get('/', listCustomers);
router.get('/:id', getCustomerDetail);
router.put('/:id', updateCustomer);

export default router;
