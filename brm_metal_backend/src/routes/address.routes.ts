
import { Router } from 'express';
import { AddressController } from '@/controllers/address.controller';
import { authenticate } from '@/middleware/auth';

const router = Router();

router.use(authenticate);

router.post('/', AddressController.createAddress);
router.get('/', AddressController.getAddresses);
router.get('/:id', AddressController.getAddress);
router.put('/:id', AddressController.updateAddress);
router.delete('/:id', AddressController.deleteAddress);

export default router;
