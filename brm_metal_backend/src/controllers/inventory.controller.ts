import { Request, Response } from 'express';
import { InventoryService } from '@/services/inventory.service';
import { ApiResponse } from '@/utils/api-response';
import { logger } from '@/config/logger';

export const InventoryController = {
  async listInventory(req: Request, res: Response) {
    try {
      const query = req.query;
      const result = await InventoryService.listInventory(query);
      ApiResponse.success(res, result, 'Inventory list retrieved successfully');
    } catch (error) {
      logger.error('List inventory error:', error);
      ApiResponse.error(res, 'Failed to retrieve inventory list', 500, error);
    }
  },
  async getInventory(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const item = await InventoryService.getInventoryByProductId(id);
      if (!item) {
        ApiResponse.notFound(res, 'Inventory item not found');
        return;
      }
      ApiResponse.success(res, item, 'Inventory item retrieved successfully');
    } catch (error) {
      logger.error('Get inventory error:', error);
      ApiResponse.error(res, 'Failed to retrieve inventory item', 500, error);
    }
  },
  async addInventory(req: Request, res: Response) {
    try {
      const data = req.body;
      const item = await InventoryService.addInventory(data);
      ApiResponse.created(res, item, 'Inventory item added successfully');
    } catch (error) {
      logger.error('Add inventory error:', error);
      const message = error instanceof Error ? error.message : '';
      if (message.includes('already exists')) {
        ApiResponse.error(res, message, 409, error);
        return;
      }
      ApiResponse.error(res, 'Failed to add inventory item', 500, error);
    }
  },
  async updateInventory(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const data = req.body;
      const item = await InventoryService.updateInventory(id, data);
      ApiResponse.success(res, item, 'Inventory updated successfully');
    } catch (error) {
      logger.error('Update inventory error:', error);
      ApiResponse.error(res, 'Failed to update inventory', 500, error);
    }
  },
  async deleteInventory(req: Request, res: Response) {
    try {
      const { id } = req.params;
      await InventoryService.deleteInventory(id);
      ApiResponse.success(res, null, 'Inventory deleted successfully');
    } catch (error) {
      logger.error('Delete inventory error:', error);
      ApiResponse.error(res, 'Failed to delete inventory', 500, error);
    }
  },
};
