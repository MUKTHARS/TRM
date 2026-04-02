
import { Address, AddressType } from '@prisma/client';

export interface CreateAddressRequest {
    type: AddressType;
    firstName: string;
    lastName: string;
    company?: string;
    addressLine1: string;
    addressLine2?: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
    phoneNumber?: string;
    isDefault?: boolean;
}

export interface UpdateAddressRequest extends Partial<CreateAddressRequest> { }

export interface AddressResponse extends Address { }
