'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import AccountLayout from '@/components/layout/AccountLayout';
import { MapPin, Plus, Edit2, Trash2, X, Loader2, Check } from 'lucide-react';
import { useAuthStore } from '@/store/auth';
import { apiClient } from '@/lib/api';
import { toast } from 'react-hot-toast';
import { Address, AddressType } from '@/types';
import { PageLoader } from '@/components/ui/page-loader';

// Zod Schema for Address
const addressSchema = z.object({
    type: z.enum([AddressType.SHIPPING, AddressType.BILLING, AddressType.BOTH]),
    firstName: z.string().min(1, 'First Name is required'),
    lastName: z.string().min(1, 'Last Name is required'),
    company: z.string().optional(),
    addressLine1: z.string().min(1, 'Address Line 1 is required'),
    addressLine2: z.string().optional(),
    city: z.string().min(1, 'City is required'),
    state: z.string().min(1, 'State is required'),
    postalCode: z.string().min(1, 'Postal Code is required'),
    country: z.string().min(1, 'Country is required'),
    phoneNumber: z.string().optional(),
    isDefault: z.boolean().optional(),
});

type AddressFormData = z.infer<typeof addressSchema>;

export default function AddressesPage() {
    const { user } = useAuthStore();
    const [addresses, setAddresses] = useState<Address[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm<AddressFormData>({
        resolver: zodResolver(addressSchema),
        defaultValues: {
            type: AddressType.SHIPPING,
            country: 'USA',
            isDefault: false,
        },
    });

    useEffect(() => {
        if (user) {
            fetchAddresses();
        }
    }, [user]);

    const fetchAddresses = async () => {
        try {
            setLoading(true);
            const response = await apiClient.get('/addresses');
            // The endpoint returns the array directly, but we handle both cases for safety
            const data = Array.isArray(response) ? response : (response.data || []);
            setAddresses(data);
        } catch (error) {
            console.error('Error fetching addresses:', error);
            // toast.error('Failed to load addresses'); 
            setAddresses([]);
        } finally {
            setLoading(false);
        }
    };

    const onSubmit = async (data: AddressFormData) => {
        try {
            setIsSubmitting(true);
            await apiClient.post('/addresses', data);
            toast.success('Address added successfully');
            setIsModalOpen(false);
            reset();
            fetchAddresses();
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'Failed to add address');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this address?')) return;

        try {
            await apiClient.delete(`/addresses/${id}`);
            toast.success('Address deleted');
            fetchAddresses();
        } catch (error) {
            toast.error('Failed to delete address');
        }
    };

    if (loading) {
        return (
            <AccountLayout>
                <PageLoader />
            </AccountLayout>
        );
    }

    return (
        <AccountLayout>
            <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-4xl font-bold text-emerald-900 mb-2 flex items-center gap-3">
                        <MapPin className="w-10 h-10 text-emerald-600" />
                        My Addresses
                    </h1>
                    <p className="text-lg text-emerald-700">
                        Manage your shipping and billing addresses
                    </p>
                </div>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="inline-flex items-center gap-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-semibold shadow-lg transition-all hover:scale-105"
                >
                    <Plus className="w-5 h-5" />
                    Add New Address
                </button>
            </div>

            {/* Address Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {addresses.map((addr) => (
                    <div
                        key={addr.id}
                        className={`group relative bg-white rounded-2xl p-6 border transition-all duration-300 ${addr.isDefault
                            ? 'border-emerald-500 shadow-md ring-1 ring-emerald-500 bg-emerald-50/10'
                            : 'border-gray-200 hover:border-emerald-300 hover:shadow-lg'
                            }`}
                    >
                        {addr.isDefault && (
                            <span className="absolute top-6 right-6 px-3 py-1 bg-emerald-100 text-emerald-700 text-xs font-bold uppercase rounded-full tracking-wide">
                                Default
                            </span>
                        )}

                        <div className="flex items-center gap-3 mb-4">
                            <div className="p-3 bg-gray-100 rounded-xl group-hover:bg-emerald-100 transition-colors">
                                <MapPin className="w-6 h-6 text-gray-500 group-hover:text-emerald-600" />
                            </div>
                            <h3 className="text-xl font-bold text-gray-900">{addr.type}</h3>
                        </div>

                        <div className="space-y-1 text-gray-600 mb-6 font-medium">
                            <p className="text-gray-900 font-semibold">{addr.firstName} {addr.lastName}</p>
                            {addr.company && <p>{addr.company}</p>}
                            <p>{addr.addressLine1}</p>
                            {addr.addressLine2 && <p>{addr.addressLine2}</p>}
                            <p>{addr.city}, {addr.state} {addr.postalCode}</p>
                            <p>{addr.country}</p>
                            {addr.phoneNumber && <p className="text-sm text-gray-400 mt-2">{addr.phoneNumber}</p>}
                        </div>

                        <div className="flex items-center gap-3 pt-4 border-t border-gray-100">
                            <button
                                onClick={() => handleDelete(addr.id)}
                                className="inline-flex items-center justify-center p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors ml-auto"
                                title="Delete Address"
                            >
                                <Trash2 className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {addresses.length === 0 && (
                <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-gray-200">
                    <div className="w-20 h-20 mx-auto mb-6 bg-gray-50 rounded-full flex items-center justify-center">
                        <MapPin className="w-10 h-10 text-gray-400" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">No Addresses Saved</h3>
                    <p className="text-gray-500 mb-8">Add an address to speed up your checkout process.</p>
                </div>
            )}

            {/* Add Address Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 min-h-screen">
                    {/* Backdrop */}
                    <div
                        className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm transition-opacity"
                        onClick={() => setIsModalOpen(false)}
                    />

                    {/* Modal Content - Compact */}
                    <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-lg max-h-[80vh] flex flex-col border border-gray-100 animate-in fade-in zoom-in-95 duration-200">

                        {/* Header - Compact */}
                        <div className="flex-none px-5 py-4 border-b border-gray-100 flex justify-between items-center bg-white rounded-t-xl z-10">
                            <div>
                                <h2 className="text-lg font-bold text-gray-900">Add New Address</h2>
                            </div>
                            <button
                                onClick={() => setIsModalOpen(false)}
                                className="p-1.5 rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Scrollable Form Body - Compact */}
                        <div className="flex-1 overflow-y-auto px-5 py-5 custom-scrollbar bg-white">
                            <form id="address-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                                {/* Name Section */}
                                <div className="grid grid-cols-2 gap-3">
                                    <div className="space-y-1">
                                        <label className="text-xs font-semibold text-gray-700">First Name <span className="text-red-500">*</span></label>
                                        <input
                                            {...register('firstName')}
                                            className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all placeholder:text-gray-400 text-sm"
                                            placeholder="John"
                                        />
                                        {errors.firstName && <p className="text-red-500 text-[10px] mt-0.5">{errors.firstName.message}</p>}
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-xs font-semibold text-gray-700">Last Name <span className="text-red-500">*</span></label>
                                        <input
                                            {...register('lastName')}
                                            className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all placeholder:text-gray-400 text-sm"
                                            placeholder="Doe"
                                        />
                                        {errors.lastName && <p className="text-red-500 text-[10px] mt-0.5">{errors.lastName.message}</p>}
                                    </div>
                                </div>

                                {/* Contact & Company */}
                                <div className="grid grid-cols-2 gap-3">
                                    <div className="space-y-1">
                                        <label className="text-xs font-semibold text-gray-700">Company (Opt)</label>
                                        <input
                                            {...register('company')}
                                            className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all placeholder:text-gray-400 text-sm"
                                            placeholder="Business"
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-xs font-semibold text-gray-700">Phone</label>
                                        <input
                                            {...register('phoneNumber')}
                                            className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all placeholder:text-gray-400 text-sm"
                                            placeholder="+1 (555) 000-0000"
                                        />
                                    </div>
                                </div>

                                {/* Address Lines */}
                                <div className="space-y-1">
                                    <label className="text-xs font-semibold text-gray-700">Street Address <span className="text-red-500">*</span></label>
                                    <input
                                        {...register('addressLine1')}
                                        className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all placeholder:text-gray-400 text-sm"
                                        placeholder="123 Main St"
                                    />
                                    {errors.addressLine1 && <p className="text-red-500 text-[10px] mt-0.5">{errors.addressLine1.message}</p>}
                                </div>
                                <div className="space-y-1">
                                    <label className="text-xs font-semibold text-gray-700">Apartment, Suite (Opt)</label>
                                    <input
                                        {...register('addressLine2')}
                                        className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all placeholder:text-gray-400 text-sm"
                                        placeholder="Apt 4B"
                                    />
                                </div>

                                {/* Location Details - Compact Grid */}
                                <div className="grid grid-cols-2 gap-3">
                                    <div className="space-y-1">
                                        <label className="text-xs font-semibold text-gray-700">City <span className="text-red-500">*</span></label>
                                        <input
                                            {...register('city')}
                                            className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all placeholder:text-gray-400 text-sm"
                                            placeholder="City"
                                        />
                                        {errors.city && <p className="text-red-500 text-[10px] mt-0.5">{errors.city.message}</p>}
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-xs font-semibold text-gray-700">State <span className="text-red-500">*</span></label>
                                        <input
                                            {...register('state')}
                                            className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all placeholder:text-gray-400 text-sm"
                                            placeholder="State"
                                        />
                                        {errors.state && <p className="text-red-500 text-[10px] mt-0.5">{errors.state.message}</p>}
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-xs font-semibold text-gray-700">Zip Code <span className="text-red-500">*</span></label>
                                        <input
                                            {...register('postalCode')}
                                            className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all placeholder:text-gray-400 text-sm"
                                            placeholder="Zip"
                                        />
                                        {errors.postalCode && <p className="text-red-500 text-[10px] mt-0.5">{errors.postalCode.message}</p>}
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-xs font-semibold text-gray-700">Country <span className="text-red-500">*</span></label>
                                        <input
                                            {...register('country')}
                                            className="w-full px-3 py-2 rounded-lg border border-gray-300 bg-gray-50 text-gray-500 outline-none text-sm cursor-not-allowed"
                                            readOnly
                                            defaultValue="United States"
                                        />
                                    </div>
                                </div>

                                {/* Footer Settings Compact */}
                                <div className="grid grid-cols-2 gap-3 pt-2">
                                    <div className="space-y-1">
                                        <label className="text-xs font-semibold text-gray-700">Type</label>
                                        <select
                                            {...register('type')}
                                            className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none bg-white text-sm"
                                        >
                                            <option value={AddressType.SHIPPING}>Shipping</option>
                                            <option value={AddressType.BILLING}>Billing</option>
                                            <option value={AddressType.BOTH}>Both</option>
                                        </select>
                                    </div>
                                    <div className="flex items-end pb-1">
                                        <label className="flex items-center gap-2 cursor-pointer select-none group">
                                            <input
                                                type="checkbox"
                                                {...register('isDefault')}
                                                className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500 border-gray-300"
                                            />
                                            <span className="text-sm text-gray-600 group-hover:text-emerald-600 transition-colors">Set as default</span>
                                        </label>
                                    </div>
                                </div>
                            </form>
                        </div>

                        {/* Footer - Compact */}
                        <div className="flex-none px-5 py-4 border-t border-gray-100 bg-gray-50 rounded-b-xl flex justify-end gap-3 z-10">
                            <button
                                type="button"
                                onClick={() => setIsModalOpen(false)}
                                className="px-4 py-2 rounded-lg text-sm font-medium text-gray-600 hover:text-gray-800 hover:bg-gray-200 transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                form="address-form"
                                disabled={isSubmitting}
                                className="px-6 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium shadow-md shadow-emerald-500/20 transition-all flex items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                            >
                                {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                                Save Address
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </AccountLayout>
    );
}
