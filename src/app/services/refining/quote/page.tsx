'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import MainLayout from '@/components/layout/main-layout';
import { useAuthGuard } from '@/lib/useAuthGuard';
import { UserRole } from '@/types';
import { apiClient } from '@/lib/api';
import { toast } from 'react-hot-toast';
import {
    Upload,
    User,
    Mail,
    Phone,
    Scale,
    FileText,
    Clock,
    Send,
    Loader2,
    X
} from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function RequestRefiningQuotePage() {
    const { user } = useAuthGuard([UserRole.CUSTOMER]);
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [files, setFiles] = useState<File[]>([]);

    // Contact Info State
    const [contactInfo, setContactInfo] = useState({
        customerName: '',
        customerEmail: '',
        customerPhone: '',
        preferredContactMethod: 'email',
        urgency: 'standard'
    });

    // Items State
    const [items, setItems] = useState([
        {
            id: 1,
            metalType: 'GOLD',
            estimatedWeight: '',
            weightUnit: 'oz',
            purity: '',
            description: ''
        }
    ]);

    // Pre-fill user data when available
    useState(() => {
        if (user) {
            setContactInfo(prev => ({
                ...prev,
                customerName: `${user.firstName} ${user.lastName}`,
                customerEmail: user.email,
                customerPhone: user.phoneNumber || prev.customerPhone
            }));
        }
    });

    const handleContactChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setContactInfo(prev => ({ ...prev, [name]: value }));
    };

    const handleItemChange = (index: number, e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        const newItems = [...items];
        (newItems[index] as any)[name] = value;
        setItems(newItems);
    };

    const addItem = () => {
        setItems([...items, {
            id: Date.now(),
            metalType: 'GOLD',
            estimatedWeight: '',
            weightUnit: 'oz',
            purity: '',
            description: ''
        }]);
    };

    const removeItem = (index: number) => {
        if (items.length > 1) {
            const newItems = items.filter((_, i) => i !== index);
            setItems(newItems);
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            setFiles(Array.from(e.target.files));
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            let imageUrls: string[] = [];

            // Upload Images
            if (files.length > 0) {
                // Upload sequentially or parallel (assuming single endpoint for simplicity or multiple calls)
                for (const file of files) {
                    const uploadFormData = new FormData();
                    uploadFormData.append('file', file);
                    // Assuming endpoint handles one file at a time based on previous code
                    const uploadRes = await apiClient.post('/upload', uploadFormData, {
                        headers: { 'Content-Type': 'multipart/form-data' }
                    });
                    if (uploadRes.data?.data?.url) imageUrls.push(uploadRes.data.data.url);
                    else if (uploadRes.data?.url) imageUrls.push(uploadRes.data.url);
                }
            }

            // Calculate primary metal info (summary) from first item for backward compatibility
            const primaryItem = items[0] || {
                metalType: 'GOLD',
                estimatedWeight: '0',
                weightUnit: 'oz',
                purity: '',
                description: ''
            };

            const payload = {
                ...contactInfo,
                // Legacy/Summary fields
                metalType: primaryItem.metalType,
                estimatedWeight: parseFloat(primaryItem.estimatedWeight || '0'),
                weightUnit: primaryItem.weightUnit,
                purity: primaryItem.purity,
                description: items.map(i => `${i.metalType} (${i.estimatedWeight} ${i.weightUnit}): ${i.description}`).join('\n'), // Combine descriptions
                images: imageUrls,
                // New Items Array
                items: items.map(item => ({
                    metalType: item.metalType,
                    estimatedWeight: parseFloat(item.estimatedWeight || '0'),
                    weightUnit: item.weightUnit,
                    purity: item.purity,
                    description: item.description
                }))
            };

            await apiClient.post('/refining/quotes', payload);

            toast.success('Quote request submitted successfully!');
            router.push('/account/refining-orders');

        } catch (error: any) {
            console.error('Submission error:', error);
            toast.error(error.response?.data?.message || 'Failed to submit quote request');
        } finally {
            setLoading(false);
        }
    };

    return (
        <MainLayout>
            <div className="bg-emerald-50 min-h-screen py-12">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">

                    <div className="text-center mb-10">
                        <h1 className="text-3xl font-bold text-emerald-900">Request Refining Quote</h1>
                        <p className="text-emerald-700 mt-2">
                            Submit your precious metals for a competitive refining quote.
                        </p>
                    </div>

                    <div className="bg-white rounded-2xl shadow-xl p-8 border border-emerald-100">
                        <form onSubmit={handleSubmit} className="space-y-8">

                            {/* Contact Info */}
                            <div>
                                <h3 className="text-lg font-semibold text-emerald-900 mb-4 flex items-center gap-2">
                                    <User className="w-5 h-5 text-emerald-600" />
                                    Contact Information
                                </h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                                        <input
                                            type="text"
                                            name="customerName"
                                            value={contactInfo.customerName}
                                            onChange={handleContactChange}
                                            required
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                                        <input
                                            type="email"
                                            name="customerEmail"
                                            value={contactInfo.customerEmail}
                                            onChange={handleContactChange}
                                            required
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                                        <input
                                            type="tel"
                                            name="customerPhone"
                                            value={contactInfo.customerPhone}
                                            onChange={handleContactChange}
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Preferred Contact</label>
                                        <select
                                            name="preferredContactMethod"
                                            value={contactInfo.preferredContactMethod}
                                            onChange={handleContactChange}
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                                        >
                                            <option value="email">Email</option>
                                            <option value="phone">Phone</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Urgency</label>
                                        <select
                                            name="urgency"
                                            value={contactInfo.urgency}
                                            onChange={handleContactChange}
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                                        >
                                            <option value="standard">Standard (7-10 days)</option>
                                            <option value="expedited">Expedited (3-5 days)</option>
                                            <option value="rush">Rush (1-2 days)</option>
                                        </select>
                                    </div>
                                </div>
                            </div>

                            <div className="border-t border-gray-100 pt-8">
                                <div className="flex justify-between items-center mb-4">
                                    <h3 className="text-lg font-semibold text-emerald-900 flex items-center gap-2">
                                        <Scale className="w-5 h-5 text-emerald-600" />
                                        Items to Refine
                                    </h3>
                                    <button type="button" onClick={addItem} className="text-sm text-emerald-600 hover:text-emerald-700 font-medium">
                                        + Add Another Item
                                    </button>
                                </div>

                                <div className="space-y-6">
                                    {items.map((item, index) => (
                                        <div key={item.id} className="bg-gray-50 p-6 rounded-xl border border-gray-200 relative">
                                            {items.length > 1 && (
                                                <button
                                                    type="button"
                                                    onClick={() => removeItem(index)}
                                                    className="absolute top-4 right-4 text-gray-400 hover:text-red-500"
                                                >
                                                    <X className="w-5 h-5" />
                                                </button>
                                            )}
                                            <h4 className="text-sm font-bold text-gray-700 mb-4">Item {index + 1}</h4>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                <div>
                                                    <label className="block text-xs font-medium text-gray-600 mb-1">Metal Type</label>
                                                    <select
                                                        name="metalType"
                                                        value={item.metalType}
                                                        onChange={(e) => handleItemChange(index, e)}
                                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                                                    >
                                                        <option value="GOLD">Gold</option>
                                                        <option value="SILVER">Silver</option>
                                                        <option value="PLATINUM">Platinum</option>
                                                        <option value="PALLADIUM">Palladium</option>
                                                    </select>
                                                </div>
                                                <div>
                                                    <label className="block text-xs font-medium text-gray-600 mb-1">Weight</label>
                                                    <div className="flex gap-2">
                                                        <input
                                                            type="number"
                                                            name="estimatedWeight"
                                                            value={item.estimatedWeight}
                                                            onChange={(e) => handleItemChange(index, e)}
                                                            step="0.01"
                                                            min="0"
                                                            required
                                                            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                                                            placeholder="0.00"
                                                        />
                                                        <select
                                                            name="weightUnit"
                                                            value={item.weightUnit}
                                                            onChange={(e) => handleItemChange(index, e)}
                                                            className="w-20 px-2 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                                                        >
                                                            <option value="oz">oz</option>
                                                            <option value="gram">g</option>
                                                            <option value="kg">kg</option>
                                                            <option value="pound">lb</option>
                                                        </select>
                                                    </div>
                                                </div>
                                                <div>
                                                    <label className="block text-xs font-medium text-gray-600 mb-1">Est. Purity (Optional)</label>
                                                    <input
                                                        type="text"
                                                        name="purity"
                                                        value={item.purity}
                                                        onChange={(e) => handleItemChange(index, e)}
                                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                                                        placeholder="e.g. 24k"
                                                    />
                                                </div>
                                                <div>
                                                    <label className="block text-xs font-medium text-gray-600 mb-1">Description</label>
                                                    <textarea
                                                        name="description"
                                                        value={item.description}
                                                        onChange={(e) => handleItemChange(index, e)}
                                                        rows={1}
                                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                                                        placeholder="Brief description..."
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    ))}

                                    <button type="button" onClick={addItem} className="w-full py-3 border-2 border-dashed border-gray-300 rounded-xl text-gray-500 font-medium hover:border-emerald-500 hover:text-emerald-600 transition-colors flex items-center justify-center gap-2">
                                        <Scale className="w-4 h-4" /> Add Another Item
                                    </button>
                                </div>
                            </div>

                            <div className="border-t border-gray-100 pt-8">
                                <h3 className="text-lg font-semibold text-emerald-900 mb-4 flex items-center gap-2">
                                    <FileText className="w-5 h-5 text-emerald-600" />
                                    Images
                                </h3>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Upload Images</label>
                                    <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:bg-gray-50 transition-colors relative">
                                        <input
                                            type="file"
                                            onChange={handleFileChange}
                                            accept="image/*"
                                            multiple
                                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                        />
                                        <div className="flex flex-col items-center pointer-events-none">
                                            <Upload className="w-8 h-8 text-emerald-500 mb-2" />
                                            <p className="text-sm text-gray-600 font-medium">
                                                {files.length > 0 ? `${files.length} file(s) selected` : 'Click or Drag to Upload Images'}
                                            </p>
                                            <p className="text-xs text-gray-400 mt-1">PNG, JPG, GIF up to 5MB</p>
                                        </div>
                                    </div>
                                    {files.length > 0 && (
                                        <div className="mt-2 text-sm text-gray-600">
                                            {files.map(f => f.name).join(', ')}
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="pt-4 flex justify-end">
                                <Button
                                    type="submit"
                                    size="xl"
                                    disabled={loading}
                                    className="bg-emerald-600 hover:bg-emerald-700 text-white min-w-[200px]"
                                >
                                    {loading ? (
                                        <Loader2 className="w-5 h-5 animate-spin mr-2" />
                                    ) : (
                                        <Send className="w-5 h-5 mr-2" />
                                    )}
                                    {loading ? 'Submitting...' : 'Submit Request'}
                                </Button>
                            </div>

                        </form>
                    </div>
                </div>
            </div>
        </MainLayout>
    );
}
