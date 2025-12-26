'use client';

import { useAuthStore } from '@/store/auth';
import { useAuthGuard } from '@/lib/useAuthGuard';
import { UserRole } from '@/types';
import AccountLayout from '@/components/layout/AccountLayout';
import {
    CreditCard,
    Plus,
    Trash2,
    CheckCircle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'react-hot-toast';

export default function PaymentMethodsPage() {
    const { user, isChecking } = useAuthGuard([UserRole.CUSTOMER]);

    const handleAddPayment = () => {
        toast('Add payment method feature coming soon!');
    };

    if (isChecking) {
        return (
            <AccountLayout>
                <div className="animate-pulse space-y-6">
                    <div className="h-8 bg-emerald-200 rounded w-1/3"></div>
                    <div className="h-64 bg-white rounded-2xl shadow-lg"></div>
                </div>
            </AccountLayout>
        );
    }

    return (
        <AccountLayout>
            {/* Header */}
            <div className="mb-8 flex items-center justify-between">
                <div>
                    <h1 className="text-4xl font-bold text-emerald-900 mb-2 flex items-center gap-3">
                        <CreditCard className="w-10 h-10 text-amber-600" />
                        Payment Methods
                    </h1>
                    <p className="text-lg text-emerald-700">
                        Manage your payment methods for faster checkout
                    </p>
                </div>
                <Button
                    onClick={handleAddPayment}
                    className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white shadow-lg"
                >
                    <Plus className="w-4 h-4 mr-2" />
                    Add Payment Method
                </Button>
            </div>

            {/* Empty State */}
            <div className="bg-white rounded-2xl shadow-lg border border-emerald-100 p-12 text-center">
                <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-amber-100 to-amber-200 rounded-full flex items-center justify-center">
                    <CreditCard className="w-12 h-12 text-amber-600" />
                </div>
                <h3 className="text-2xl font-bold text-emerald-900 mb-2">No Payment Methods Yet</h3>
                <p className="text-emerald-700 mb-6 max-w-md mx-auto">
                    Add a payment method to make purchases faster and more convenient. Your payment information is securely encrypted.
                </p>
                <Button
                    onClick={handleAddPayment}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white"
                >
                    <Plus className="w-4 h-4 mr-2" />
                    Add Your First Payment Method
                </Button>

                {/* Payment Method Types */}
                <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="p-6 bg-emerald-50 rounded-xl border-2 border-emerald-100">
                        <div className="w-12 h-12 mx-auto mb-4 bg-emerald-100 rounded-full flex items-center justify-center">
                            <CreditCard className="w-6 h-6 text-emerald-600" />
                        </div>
                        <h4 className="font-bold text-emerald-900 mb-2">Credit/Debit Cards</h4>
                        <p className="text-sm text-emerald-700">Visa, Mastercard, American Express</p>
                    </div>

                    <div className="p-6 bg-blue-50 rounded-xl border-2 border-blue-100">
                        <div className="w-12 h-12 mx-auto mb-4 bg-blue-100 rounded-full flex items-center justify-center">
                            <CreditCard className="w-6 h-6 text-blue-600" />
                        </div>
                        <h4 className="font-bold text-blue-900 mb-2">Bank Transfer</h4>
                        <p className="text-sm text-blue-700">Direct bank account transfer</p>
                    </div>

                    <div className="p-6 bg-purple-50 rounded-xl border-2 border-purple-100">
                        <div className="w-12 h-12 mx-auto mb-4 bg-purple-100 rounded-full flex items-center justify-center">
                            <CheckCircle className="w-6 h-6 text-purple-600" />
                        </div>
                        <h4 className="font-bold text-purple-900 mb-2">Digital Wallets</h4>
                        <p className="text-sm text-purple-700">PayPal, Stripe, and more</p>
                    </div>
                </div>
            </div>
        </AccountLayout>
    );
}
