import { Router } from 'express';
import { InventoryController } from '@/controllers/inventory.controller';
import { authenticate, requireAdmin } from '@/middleware/auth';

const router = Router();

// List inventory with search/filter
router.get('/', authenticate, requireAdmin, InventoryController.listInventory);
// Get single inventory item
router.get('/:id', authenticate, requireAdmin, InventoryController.getInventory);
// Add inventory item
router.post('/', authenticate, requireAdmin, InventoryController.addInventory);
// Update inventory item
router.put('/:id', authenticate, requireAdmin, InventoryController.updateInventory);
// Delete inventory item
router.delete('/:id', authenticate, requireAdmin, InventoryController.deleteInventory);

export default router;
