
import { prisma } from '@/config/database';
import { logger } from '@/config/logger';
import { CreateAddressRequest, UpdateAddressRequest, AddressResponse } from '@/types/address';

export class AddressService {
  /**
     * Create a new address
     */
  static async createAddress(userId: string, data: CreateAddressRequest): Promise<AddressResponse> {
    try {
      // If setting as default, unset other defaults of same type
      if (data.isDefault) {
        await prisma.address.updateMany({
          where: { userId, type: data.type, isDefault: true },
          data: { isDefault: false },
        });
      }

      const address = await prisma.address.create({
        data: {
          ...data,
          userId,
        },
      });

      return address;
    } catch (error) {
      logger.error('Error creating address:', error);
      throw error;
    }
  }

  /**
     * Get user addresses
     */
  static async getUserAddresses(userId: string): Promise<AddressResponse[]> {
    try {
      return await prisma.address.findMany({
        where: { userId, deletedAt: null },
        orderBy: { createdAt: 'desc' },
      });
    } catch (error) {
      logger.error('Error getting user addresses:', error);
      throw error;
    }
  }

  /**
     * Get address by ID
     */
  static async getAddressById(addressId: string, userId: string): Promise<AddressResponse | null> {
    try {
      return await prisma.address.findFirst({
        where: { id: addressId, userId, deletedAt: null },
      });
    } catch (error) {
      logger.error('Error getting address by ID:', error);
      throw error;
    }
  }

  /**
     * Update address
     */
  static async updateAddress(addressId: string, userId: string, data: UpdateAddressRequest): Promise<AddressResponse> {
    try {
      const address = await prisma.address.findFirst({
        where: { id: addressId, userId, deletedAt: null },
      });

      if (!address) {
        throw new Error('Address not found');
      }

      // If setting as default, unset other defaults
      if (data.isDefault) {
        await prisma.address.updateMany({
          where: {
            userId,
            type: data.type || address.type,
            isDefault: true,
            id: { not: addressId },
          },
          data: { isDefault: false },
        });
      }

      return await prisma.address.update({
        where: { id: addressId },
        data: {
          ...data,
          updatedAt: new Date(),
        },
      });
    } catch (error) {
      logger.error('Error updating address:', error);
      throw error;
    }
  }

  /**
     * Delete address
     */
  static async deleteAddress(addressId: string, userId: string): Promise<void> {
    try {
      const address = await prisma.address.findFirst({
        where: { id: addressId, userId, deletedAt: null },
      });

      if (!address) {
        throw new Error('Address not found');
      }

      await prisma.address.update({
        where: { id: addressId },
        data: {
          deletedAt: new Date(),
          updatedAt: new Date(),
        },
      });
    } catch (error) {
      logger.error('Error deleting address:', error);
      throw error;
    }
  }
}
