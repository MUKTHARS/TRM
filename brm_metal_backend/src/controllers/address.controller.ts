
import { Request, Response } from 'express';
import { AddressService } from '@/services/address.service';
import { ApiResponse } from '@/utils/api-response';
import { logger } from '@/config/logger';

export const AddressController = {
  async createAddress(req: Request, res: Response) {
    try {
      const userId = req.user.userId;
      const data = req.body;
      const address = await AddressService.createAddress(userId, data);
      ApiResponse.created(res, address, 'Address created successfully');
    } catch (error) {
      logger.error('Create address error:', error);
      ApiResponse.error(res, 'Failed to create address', 500, error);
    }
  },

  async getAddresses(req: Request, res: Response) {
    try {
      const userId = req.user.userId;
      const addresses = await AddressService.getUserAddresses(userId);
      ApiResponse.success(res, addresses, 'Addresses retrieved successfully');
    } catch (error) {
      logger.error('Get addresses error:', error);
      ApiResponse.error(res, 'Failed to retrieve addresses', 500, error);
    }
  },

  async getAddress(req: Request, res: Response) {
    try {
      const userId = req.user.userId;
      const { id } = req.params;
      const address = await AddressService.getAddressById(id, userId);

      if (!address) {
        ApiResponse.notFound(res, 'Address not found');
        return;
      }

      ApiResponse.success(res, address, 'Address retrieved successfully');
    } catch (error) {
      logger.error('Get address error:', error);
      ApiResponse.error(res, 'Failed to retrieve address', 500, error);
    }
  },

  async updateAddress(req: Request, res: Response) {
    try {
      const userId = req.user.userId;
      const { id } = req.params;
      const data = req.body;
      const address = await AddressService.updateAddress(id, userId, data);
      ApiResponse.success(res, address, 'Address updated successfully');
    } catch (error) {
      logger.error('Update address error:', error);
      ApiResponse.error(res, 'Failed to update address', 500, error);
    }
  },

  async deleteAddress(req: Request, res: Response) {
    try {
      const userId = req.user.userId;
      const { id } = req.params;
      await AddressService.deleteAddress(id, userId);
      ApiResponse.success(res, null, 'Address deleted successfully');
    } catch (error) {
      logger.error('Delete address error:', error);
      ApiResponse.error(res, 'Failed to delete address', 500, error);
    }
  },
};
