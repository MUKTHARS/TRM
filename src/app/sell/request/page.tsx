'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  CheckCircle,
  Package,
  Mail,
  Phone,
  FileText,
  DollarSign,
  AlertCircle,
  Loader2,
  ArrowRight
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import MainLayout from '@/components/layout/main-layout';
import { formatCurrency } from '@/lib/utils';
import { toast } from 'react-hot-toast';
import { apiClient } from '@/lib/api';

interface SellItem {
  metalType: string;
  form: string;
  condition: string;
  weight: number;
  purity: string;
  estimatedValue: number;
}

interface SellRequestData {
  items: SellItem[];
  totalValue: number;
}

export default function SellRequestPage() {
  const router = useRouter();
  const [requestData, setRequestData] = useState<SellRequestData | null>(null);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    country: 'United Kingdom',
    paymentMethod: 'bank_transfer',
    notes: ''
  });

  useEffect(() => {
    // Load data from sessionStorage
    const stored = sessionStorage.getItem('sellRequestData');
    if (stored) {
      try {
        setRequestData(JSON.parse(stored));
      } catch (e) {
        toast.error('Invalid request data');
        router.push('/sell');
      }
    } else {
      toast.error('No items to submit');
      router.push('/sell');
    }
  }, [router]);

  const handleNextStep = (e: React.FormEvent) => {
    e.preventDefault();

    if (!requestData) {
      toast.error('No items to submit');
      return;
    }

    // Validate required fields
    if (!formData.fullName || !formData.email || !formData.phone) {
      toast.error('Please fill in all required contact information');
      return;
    }

    if (!formData.address || !formData.city || !formData.zipCode || !formData.country) {
      toast.error('Please fill in all required address fields');
      return;
    }

    // Save step 1 data to session storage
    const step1Data = {
      requestData,
      contactInfo: {
        fullName: formData.fullName,
        email: formData.email,
        phone: formData.phone
      },
      shippingAddress: {
        address: formData.address,
        city: formData.city,
        state: formData.state,
        zipCode: formData.zipCode,
        country: formData.country
      },
      paymentMethod: formData.paymentMethod,
      notes: formData.notes
    };

    sessionStorage.setItem('sellRequestStep1', JSON.stringify(step1Data));
    
    // Navigate to shipping method selection
    router.push('/sell/request/shipping');
  };

  if (!requestData) {
    return (
      <MainLayout>
        <div className="min-h-screen flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      {/* Header with progress indicator */}
      <section className="bg-gradient-to-br from-emerald-900 via-emerald-800 to-emerald-900 text-white py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <Button
            variant="ghost"
            onClick={() => router.push('/sell')}
            className="text-white hover:bg-white/10 mb-6"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Calculator
          </Button>
          <h1 className="text-3xl lg:text-4xl font-bold mb-2">
            Sell Your Precious Metals - Step 1 of 2
          </h1>
          <p className="text-emerald-100">
            Complete your contact and payment details
          </p>
          
          {/* Progress bar */}
          <div className="mt-6">
            <div className="flex items-center justify-between max-w-md">
              <div className="flex flex-col items-center">
                <div className="w-10 h-10 rounded-full bg-emerald-500 flex items-center justify-center">
                  <span className="font-bold">1</span>
                </div>
                <span className="text-sm mt-2 text-emerald-200">Contact Details</span>
              </div>
              <div className="flex-1 h-1 bg-emerald-700 mx-4"></div>
              <div className="flex flex-col items-center">
                <div className="w-10 h-10 rounded-full bg-emerald-700 flex items-center justify-center">
                  <span className="font-bold text-emerald-300">2</span>
                </div>
                <span className="text-sm mt-2 text-emerald-300">Shipping Method</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-12 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column - Items Summary */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-xl shadow-lg border border-emerald-100 p-6 sticky top-4">
                <h2 className="text-xl font-bold text-emerald-900 mb-4 flex items-center">
                  <Package className="w-5 h-5 mr-2 text-emerald-600" />
                  Items Summary
                </h2>

                <div className="space-y-3 mb-6">
                  {requestData.items.map((item, index) => (
                    <div key={index} className="border-b border-emerald-200 pb-3 last:border-0">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium text-emerald-900">
                          Item {index + 1}
                        </span>
                        <span className="text-sm font-bold text-emerald-900">
                          {formatCurrency(item.estimatedValue)}
                        </span>
                      </div>
                      <div className="text-xs text-emerald-700 space-y-0.5">
                        <div>{item.metalType} {item.form}</div>
                        <div>{item.weight}g • {item.purity} • {item.condition}</div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="pt-4 border-t border-emerald-200">
                  <div className="flex items-center justify-between">
                    <span className="text-lg font-semibold text-emerald-900">Total Value</span>
                    <span className="text-2xl font-bold text-emerald-900">
                      {formatCurrency(requestData.totalValue)}
                    </span>
                  </div>
                  <p className="text-xs text-emerald-600 mt-2">
                    * Final value determined after professional evaluation
                  </p>
                </div>
              </div>
            </div>

            {/* Right Column - Form */}
            <div className="lg:col-span-2">
              <form onSubmit={handleNextStep} className="space-y-6">
                {/* Contact Information */}
                <div className="bg-white rounded-xl shadow-lg border border-emerald-100 p-6">
                  <h2 className="text-xl font-bold text-emerald-900 mb-6 flex items-center">
                    <FileText className="w-5 h-5 mr-2 text-emerald-600" />
                    Your Contact Information
                  </h2>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-emerald-900 mb-2">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.fullName}
                        onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                        className="w-full px-4 py-2.5 border border-emerald-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-emerald-900"
                        placeholder="John Smith"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-emerald-900 mb-2">
                        Email *
                      </label>
                      <input
                        type="email"
                        required
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className="w-full px-4 py-2.5 border border-emerald-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-emerald-900"
                        placeholder="john@example.com"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-emerald-900 mb-2">
                        Phone Number *
                      </label>
                      <input
                        type="tel"
                        required
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        className="w-full px-4 py-2.5 border border-emerald-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-emerald-900"
                        placeholder="+44 20 7123 4567"
                      />
                    </div>
                  </div>
                </div>

                {/* Address Section */}
                <div className="bg-white rounded-xl shadow-lg border border-emerald-100 p-6">
                  <h2 className="text-xl font-bold text-emerald-900 mb-6 flex items-center">
                    <Mail className="w-5 h-5 mr-2 text-emerald-600" />
                    Your Address
                  </h2>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-emerald-900 mb-2">
                        Street Address *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.address}
                        onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                        className="w-full px-4 py-2.5 border border-emerald-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-emerald-900"
                        placeholder="123 Main Street"
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-emerald-900 mb-2">
                          Town/City *
                        </label>
                        <input
                          type="text"
                          required
                          value={formData.city}
                          onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                          className="w-full px-4 py-2.5 border border-emerald-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-emerald-900"
                          placeholder="London"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-emerald-900 mb-2">
                          Postcode *
                        </label>
                        <input
                          type="text"
                          required
                          value={formData.zipCode}
                          onChange={(e) => setFormData({ ...formData, zipCode: e.target.value })}
                          className="w-full px-4 py-2.5 border border-emerald-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-emerald-900"
                          placeholder="EC1N 8JT"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-emerald-900 mb-2">
                        Country *
                      </label>
                      <select
                        required
                        value={formData.country}
                        onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                        className="w-full px-4 py-2.5 border border-emerald-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-emerald-900"
                      >
                        <option value="United Kingdom">United Kingdom</option>
                        <option value="England">England</option>
                        <option value="Scotland">Scotland</option>
                        <option value="Wales">Wales</option>
                        <option value="Northern Ireland">Northern Ireland</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Payment Options */}
                <div className="bg-white rounded-xl shadow-lg border border-emerald-100 p-6">
                  <h2 className="text-xl font-bold text-emerald-900 mb-6 flex items-center">
                    <DollarSign className="w-5 h-5 mr-2 text-emerald-600" />
                    Payment Details
                  </h2>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-emerald-900 mb-2">
                        Preferred Payment Method *
                      </label>
                      <select
                        required
                        value={formData.paymentMethod}
                        onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
                        className="w-full px-4 py-2.5 border border-emerald-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-emerald-900"
                      >
                        <option value="bank_transfer">Bank Transfer</option>
                        <option value="paypal">PayPal</option>
                        <option value="check">Cheque by Post</option>
                        <option value="cash">Cash (In-person only)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-emerald-900 mb-2">
                        Additional Notes (Optional)
                      </label>
                      <textarea
                        value={formData.notes}
                        onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                        rows={3}
                        className="w-full px-4 py-2.5 border border-emerald-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-emerald-900"
                        placeholder="Any special instructions or additional information..."
                      />
                    </div>
                  </div>
                </div>

                {/* Important Notice */}
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 flex items-start space-x-3">
                  <AlertCircle className="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" />
                  <div className="text-sm text-amber-800">
                    <strong>BRM Metals Commitment:</strong> All valuations are estimates. Final payment is determined after professional assay. If you're not satisfied with our offer, we return your items at no cost with full insurance coverage.
                  </div>
                </div>

                {/* Navigation Buttons */}
                <div className="flex flex-col sm:flex-row gap-4">
                  <Button
                    type="button"
                    variant="outline"
                    style={{
                      borderColor: '#d4af37',
                      color: '#1a472a'
                    }}
                    onClick={() => router.push('/sell')}
                    className="flex-1"
                  >
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back to Calculator
                  </Button>
                  <Button
                    type="submit"
                    disabled={loading}
                    style={{
                      backgroundColor: '#d4af37',
                      color: '#1a472a'
                    }}
                    className="flex-1 hover:bg-amber-500"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        Next: Choose Shipping Method
                        <ArrowRight className="w-4 h-4 ml-2" />
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </section>
    </MainLayout>
  );
}

// 'use client';

// import React, { useState, useEffect } from 'react';
// import { useRouter } from 'next/navigation';
// import {
//   ArrowLeft,
//   CheckCircle,
//   Package,
//   Mail,
//   Phone,
//   FileText,
//   DollarSign,
//   AlertCircle,
//   Loader2,
//   ArrowRight,
//   Building,
//   CreditCard,
//   Lock,
//   Shield,
//   Banknote
// } from 'lucide-react';
// import { Button } from '@/components/ui/button';
// import MainLayout from '@/components/layout/main-layout';
// import { formatCurrency } from '@/lib/utils';
// import { toast } from 'react-hot-toast';

// interface SellItem {
//   metalType: string;
//   form: string;
//   condition: string;
//   weight: number;
//   purity: string;
//   estimatedValue: number;
// }

// interface SellRequestData {
//   items: SellItem[];
//   totalValue: number;
// }

// export default function SellRequestPage() {
//   const router = useRouter();
//   const [requestData, setRequestData] = useState<SellRequestData | null>(null);
//   const [loading, setLoading] = useState(false);
//   const [formData, setFormData] = useState({
//     fullName: '',
//     email: '',
//     phone: '',
//     address: '',
//     city: '',
//     state: '',
//     zipCode: '',
//     country: 'United Kingdom',
//     paymentMethod: 'bank_transfer',
//     notes: '',
//     // Bank transfer details (UK specific)
//     bankDetails: {
//       accountHolderName: '',
//       accountNumber: '',
//       sortCode: '',
//       bankName: '',
//       reference: ''
//     }
//   });

//   // Generate default reference
//   useEffect(() => {
//     if (requestData && !formData.bankDetails.reference) {
//       const ref = `BRM${Date.now().toString().slice(-6)}`;
//       setFormData(prev => ({
//         ...prev,
//         bankDetails: {
//           ...prev.bankDetails,
//           reference: ref
//         }
//       }));
//     }
//   }, [requestData]);

//   useEffect(() => {
//     // Load data from sessionStorage
//     const stored = sessionStorage.getItem('sellRequestData');
//     if (stored) {
//       try {
//         setRequestData(JSON.parse(stored));
//       } catch (e) {
//         toast.error('Invalid request data');
//         router.push('/sell');
//       }
//     } else {
//       toast.error('No items to submit');
//       router.push('/sell');
//     }
//   }, [router]);

//   const validateUKBankDetails = () => {
//     const { accountHolderName, accountNumber, sortCode } = formData.bankDetails;
    
//     // Validate sort code (6 digits, can have hyphens: 12-34-56 or 123456)
//     const cleanSortCode = sortCode.replace(/-/g, '');
//     if (!/^\d{6}$/.test(cleanSortCode)) {
//       toast.error('Sort code must be 6 digits (e.g., 12-34-56 or 123456)');
//       return false;
//     }

//     // Validate account number (8 digits)
//     const cleanAccountNumber = accountNumber.replace(/\s/g, '');
//     if (!/^\d{8}$/.test(cleanAccountNumber)) {
//       toast.error('Account number must be 8 digits');
//       return false;
//     }

//     // Validate account holder name
//     if (!accountHolderName.trim()) {
//       toast.error('Account holder name is required');
//       return false;
//     }

//     return true;
//   };

//   const handleNextStep = (e: React.FormEvent) => {
//     e.preventDefault();

//     if (!requestData) {
//       toast.error('No items to submit');
//       return;
//     }

//     // Validate required fields
//     if (!formData.fullName || !formData.email || !formData.phone) {
//       toast.error('Please fill in all required contact information');
//       return;
//     }

//     if (!formData.address || !formData.city || !formData.zipCode || !formData.country) {
//       toast.error('Please fill in all required address fields');
//       return;
//     }

//     // Validate bank details if bank transfer selected
//     if (formData.paymentMethod === 'bank_transfer') {
//       if (!validateUKBankDetails()) {
//         return;
//       }
//     }

//     // Save step 1 data to session storage
//     const step1Data = {
//       requestData,
//       contactInfo: {
//         fullName: formData.fullName,
//         email: formData.email,
//         phone: formData.phone
//       },
//       shippingAddress: {
//         address: formData.address,
//         city: formData.city,
//         state: formData.state,
//         zipCode: formData.zipCode,
//         country: formData.country
//       },
//       paymentMethod: formData.paymentMethod,
//       bankDetails: formData.paymentMethod === 'bank_transfer' ? formData.bankDetails : undefined,
//       notes: formData.notes
//     };

//     sessionStorage.setItem('sellRequestStep1', JSON.stringify(step1Data));
    
//     // Navigate to shipping method selection
//     router.push('/sell/request/shipping');
//   };

//   // Format sort code as user types (12-34-56)
//   const handleSortCodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//     let value = e.target.value.replace(/\D/g, '');
    
//     if (value.length > 6) value = value.substring(0, 6);
    
//     // Format with hyphens
//     if (value.length > 4) {
//       value = `${value.substring(0, 2)}-${value.substring(2, 4)}-${value.substring(4)}`;
//     } else if (value.length > 2) {
//       value = `${value.substring(0, 2)}-${value.substring(2)}`;
//     }
    
//     setFormData({
//       ...formData,
//       bankDetails: {
//         ...formData.bankDetails,
//         sortCode: value
//       }
//     });
//   };

//   // Format account number as user types (spaces every 4 digits)
//   const handleAccountNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//     let value = e.target.value.replace(/\D/g, '');
    
//     if (value.length > 8) value = value.substring(0, 8);
    
//     // Add space after 4 digits for readability
//     if (value.length > 4) {
//       value = `${value.substring(0, 4)} ${value.substring(4)}`;
//     }
    
//     setFormData({
//       ...formData,
//       bankDetails: {
//         ...formData.bankDetails,
//         accountNumber: value
//       }
//     });
//   };

//   if (!requestData) {
//     return (
//       <MainLayout>
//         <div className="min-h-screen flex items-center justify-center">
//           <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
//         </div>
//       </MainLayout>
//     );
//   }

//   return (
//     <MainLayout>
//       {/* Header with progress indicator */}
//       <section className="bg-gradient-to-br from-emerald-900 via-emerald-800 to-emerald-900 text-white py-12">
//         <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
//           <Button
//             variant="ghost"
//             onClick={() => router.push('/sell')}
//             className="text-white hover:bg-white/10 mb-6"
//           >
//             <ArrowLeft className="w-4 h-4 mr-2" />
//             Back to Calculator
//           </Button>
//           <h1 className="text-3xl lg:text-4xl font-bold mb-2">
//             Sell Your Precious Metals - Step 1 of 2
//           </h1>
//           <p className="text-emerald-100">
//             Complete your contact and payment details
//           </p>
          
//           {/* Progress bar */}
//           <div className="mt-6">
//             <div className="flex items-center justify-between max-w-md">
//               <div className="flex flex-col items-center">
//                 <div className="w-10 h-10 rounded-full bg-emerald-500 flex items-center justify-center">
//                   <span className="font-bold">1</span>
//                 </div>
//                 <span className="text-sm mt-2 text-emerald-200">Contact & Payment</span>
//               </div>
//               <div className="flex-1 h-1 bg-emerald-700 mx-4"></div>
//               <div className="flex flex-col items-center">
//                 <div className="w-10 h-10 rounded-full bg-emerald-700 flex items-center justify-center">
//                   <span className="font-bold text-emerald-300">2</span>
//                 </div>
//                 <span className="text-sm mt-2 text-emerald-300">Shipping Method</span>
//               </div>
//             </div>
//           </div>
//         </div>
//       </section>

//       <section className="py-12 bg-white">
//         <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
//           <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
//             {/* Left Column - Items Summary */}
//             <div className="lg:col-span-1">
//               <div className="bg-white rounded-xl shadow-lg border border-emerald-100 p-6 sticky top-4">
//                 <h2 className="text-xl font-bold text-emerald-900 mb-4 flex items-center">
//                   <Package className="w-5 h-5 mr-2 text-emerald-600" />
//                   Items Summary
//                 </h2>

//                 <div className="space-y-3 mb-6">
//                   {requestData.items.map((item, index) => (
//                     <div key={index} className="border-b border-emerald-200 pb-3 last:border-0">
//                       <div className="flex items-center justify-between mb-1">
//                         <span className="text-sm font-medium text-emerald-900">
//                           Item {index + 1}
//                         </span>
//                         <span className="text-sm font-bold text-emerald-900">
//                           {formatCurrency(item.estimatedValue)}
//                         </span>
//                       </div>
//                       <div className="text-xs text-emerald-700 space-y-0.5">
//                         <div>{item.metalType} {item.form}</div>
//                         <div>{item.weight}g • {item.purity} • {item.condition}</div>
//                       </div>
//                     </div>
//                   ))}
//                 </div>

//                 <div className="pt-4 border-t border-emerald-200">
//                   <div className="flex items-center justify-between">
//                     <span className="text-lg font-semibold text-emerald-900">Total Value</span>
//                     <span className="text-2xl font-bold text-emerald-900">
//                       {formatCurrency(requestData.totalValue)}
//                     </span>
//                   </div>
//                   <p className="text-xs text-emerald-600 mt-2">
//                     * Final value determined after professional evaluation
//                   </p>
//                 </div>

//                 {/* Secure Payment Notice */}
//                 <div className="mt-6 p-4 bg-emerald-50 border border-emerald-200 rounded-lg">
//                   <div className="flex items-start gap-3">
//                     <Shield className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
//                     <div>
//                       <p className="text-sm font-medium text-emerald-900">Secure Payment</p>
//                       <p className="text-xs text-emerald-700 mt-1">
//                         All payments processed securely. Bank details encrypted end-to-end.
//                       </p>
//                     </div>
//                   </div>
//                 </div>
//               </div>
//             </div>

//             {/* Right Column - Form */}
//             <div className="lg:col-span-2">
//               <form onSubmit={handleNextStep} className="space-y-6">
//                 {/* Contact Information */}
//                 {/* <div className="bg-white rounded-xl shadow-lg border border-emerald-100 p-6">
//                   <h2 className="text-xl font-bold text-emerald-900 mb-6 flex items-center">
//                     <FileText className="w-5 h-5 mr-2 text-emerald-600" />
//                     Your Contact Information
//                   </h2>

//                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                     <div>
//                       <label className="block text-sm font-medium text-emerald-900 mb-2">
//                         Full Name *
//                       </label>
//                       <input
//                         type="text"
//                         required
//                         value={formData.fullName}
//                         onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
//                         className="w-full px-4 py-2.5 border border-emerald-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-emerald-900"
//                         placeholder="John Smith"
//                       />
//                     </div>

//                     <div>
//                       <label className="block text-sm font-medium text-emerald-900 mb-2">
//                         Email *
//                       </label>
//                       <input
//                         type="email"
//                         required
//                         value={formData.email}
//                         onChange={(e) => setFormData({ ...formData, email: e.target.value })}
//                         className="w-full px-4 py-2.5 border border-emerald-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-emerald-900"
//                         placeholder="john@example.com"
//                       />
//                     </div>

//                     <div>
//                       <label className="block text-sm font-medium text-emerald-900 mb-2">
//                         Phone Number *
//                       </label>
//                       <input
//                         type="tel"
//                         required
//                         value={formData.phone}
//                         onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
//                         className="w-full px-4 py-2.5 border border-emerald-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-emerald-900"
//                         placeholder="+44 20 7123 4567"
//                       />
//                     </div>
//                   </div>
//                 </div>

//                 {/* Address Section *
//                 <div className="bg-white rounded-xl shadow-lg border border-emerald-100 p-6">
//                   <h2 className="text-xl font-bold text-emerald-900 mb-6 flex items-center">
//                     <Building className="w-5 h-5 mr-2 text-emerald-600" />
//                     Your Address
//                   </h2>

//                   <div className="space-y-4">
//                     <div>
//                       <label className="block text-sm font-medium text-emerald-900 mb-2">
//                         Street Address *
//                       </label>
//                       <input
//                         type="text"
//                         required
//                         value={formData.address}
//                         onChange={(e) => setFormData({ ...formData, address: e.target.value })}
//                         className="w-full px-4 py-2.5 border border-emerald-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-emerald-900"
//                         placeholder="123 Main Street"
//                       />
//                     </div>

//                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                       <div>
//                         <label className="block text-sm font-medium text-emerald-900 mb-2">
//                           Town/City *
//                         </label>
//                         <input
//                           type="text"
//                           required
//                           value={formData.city}
//                           onChange={(e) => setFormData({ ...formData, city: e.target.value })}
//                           className="w-full px-4 py-2.5 border border-emerald-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-emerald-900"
//                           placeholder="London"
//                         />
//                       </div>

//                       <div>
//                         <label className="block text-sm font-medium text-emerald-900 mb-2">
//                           Postcode *
//                         </label>
//                         <input
//                           type="text"
//                           required
//                           value={formData.zipCode}
//                           onChange={(e) => setFormData({ ...formData, zipCode: e.target.value })}
//                           className="w-full px-4 py-2.5 border border-emerald-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-emerald-900"
//                           placeholder="EC1N 8JT"
//                         />
//                       </div>
//                     </div>

//                     <div>
//                       <label className="block text-sm font-medium text-emerald-900 mb-2">
//                         Country *
//                       </label>
//                       <select
//                         required
//                         value={formData.country}
//                         onChange={(e) => setFormData({ ...formData, country: e.target.value })}
//                         className="w-full px-4 py-2.5 border border-emerald-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-emerald-900"
//                       >
//                         <option value="United Kingdom">United Kingdom</option>
//                         <option value="England">England</option>
//                         <option value="Scotland">Scotland</option>
//                         <option value="Wales">Wales</option>
//                         <option value="Northern Ireland">Northern Ireland</option>
//                       </select>
//                     </div>
//                   </div>
//                 </div> */}

//                 {/* Payment Options */}
//                 <div className="bg-white rounded-xl shadow-lg border border-emerald-100 p-6">
//                   <h2 className="text-xl font-bold text-emerald-900 mb-6 flex items-center">
//                     <DollarSign className="w-5 h-5 mr-2 text-emerald-600" />
//                     Payment Details
//                   </h2>

//                   <div className="space-y-6">
//                     <div>
//                       <label className="block text-sm font-medium text-emerald-900 mb-2">
//                         Preferred Payment Method *
//                       </label>
//                       <select
//                         required
//                         value={formData.paymentMethod}
//                         onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
//                         className="w-full px-4 py-2.5 border border-emerald-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-emerald-900"
//                       >
//                         <option value="bank_transfer">Bank Transfer (UK)</option>
//                         <option value="paypal">PayPal</option>
//                         <option value="check">Cheque by Post</option>
//                         <option value="cash">Cash (In-person only)</option>
//                       </select>
//                     </div>

//                     {/* Bank Transfer Details */}
//                     {formData.paymentMethod === 'bank_transfer' && (
//                       <div className="space-y-4">
//                         <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
//                           <h3 className="font-bold text-blue-900 mb-2 flex items-center gap-2">
//                             <Banknote className="w-5 h-5 text-blue-600" />
//                             UK Bank Transfer Details
//                           </h3>
//                           <p className="text-sm text-blue-700">
//                             Provide your UK bank account details for secure payment. All details are encrypted.
//                           </p>
//                         </div>

//                         <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                           <div>
//                             <label className="block text-sm font-medium text-emerald-900 mb-2">
//                               Account Holder Name *
//                             </label>
//                             <input
//                               type="text"
//                               required
//                               value={formData.bankDetails.accountHolderName}
//                               onChange={(e) => setFormData({
//                                 ...formData,
//                                 bankDetails: {
//                                   ...formData.bankDetails,
//                                   accountHolderName: e.target.value
//                                 }
//                               })}
//                               className="w-full px-4 py-2.5 border border-emerald-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-emerald-900"
//                               placeholder="As shown on bank account"
//                             />
//                           </div>

//                           <div>
//                             <label className="block text-sm font-medium text-emerald-900 mb-2">
//                               Bank Name (Optional)
//                             </label>
//                             <input
//                               type="text"
//                               value={formData.bankDetails.bankName}
//                               onChange={(e) => setFormData({
//                                 ...formData,
//                                 bankDetails: {
//                                   ...formData.bankDetails,
//                                   bankName: e.target.value
//                                 }
//                               })}
//                               className="w-full px-4 py-2.5 border border-emerald-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-emerald-900"
//                               placeholder="e.g., Barclays, HSBC"
//                             />
//                           </div>
//                         </div>

//                         <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                           <div>
//                             <label className="block text-sm font-medium text-emerald-900 mb-2">
//                               Sort Code *
//                             </label>
//                             <input
//                               type="text"
//                               required
//                               value={formData.bankDetails.sortCode}
//                               onChange={handleSortCodeChange}
//                               pattern="\d{2}-\d{2}-\d{2}"
//                               className="w-full px-4 py-2.5 border border-emerald-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-emerald-900 font-mono"
//                               placeholder="12-34-56"
//                               maxLength={8}
//                             />
//                             <p className="text-xs text-emerald-600 mt-1">Format: 12-34-56</p>
//                           </div>

//                           <div>
//                             <label className="block text-sm font-medium text-emerald-900 mb-2">
//                               Account Number *
//                             </label>
//                             <input
//                               type="text"
//                               required
//                               value={formData.bankDetails.accountNumber}
//                               onChange={handleAccountNumberChange}
//                               pattern="\d{8}"
//                               className="w-full px-4 py-2.5 border border-emerald-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-emerald-900 font-mono"
//                               placeholder="12345678"
//                               maxLength={9}
//                             />
//                             <p className="text-xs text-emerald-600 mt-1">8 digits</p>
//                           </div>
//                         </div>

//                         <div>
//                           <label className="block text-sm font-medium text-emerald-900 mb-2">
//                             Payment Reference *
//                           </label>
//                           <div className="flex items-center gap-2">
//                             <input
//                               type="text"
//                               required
//                               value={formData.bankDetails.reference}
//                               onChange={(e) => setFormData({
//                                 ...formData,
//                                 bankDetails: {
//                                   ...formData.bankDetails,
//                                   reference: e.target.value.toUpperCase()
//                                 }
//                               })}
//                               className="flex-1 px-4 py-2.5 border border-emerald-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-emerald-900 font-mono"
//                               placeholder="BRM123456"
//                               maxLength={20}
//                             />
//                             <button
//                               type="button"
//                               onClick={() => {
//                                 const ref = `BRM${Date.now().toString().slice(-6)}`;
//                                 setFormData({
//                                   ...formData,
//                                   bankDetails: {
//                                     ...formData.bankDetails,
//                                     reference: ref
//                                   }
//                                 });
//                               }}
//                               className="px-4 py-2.5 bg-emerald-100 text-emerald-700 rounded-lg font-medium hover:bg-emerald-200 transition-colors"
//                             >
//                               Generate
//                             </button>
//                           </div>
//                           <p className="text-xs text-emerald-600 mt-1">
//                             Include this reference when we send your payment
//                           </p>
//                         </div>

//                         {/* Bank Transfer Security Info */}
//                         <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-lg">
//                           <div className="flex items-start gap-3">
//                             <Lock className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
//                             <div>
//                               <p className="font-medium text-emerald-900 mb-1">Bank Transfer Security</p>
//                               <ul className="text-xs text-emerald-700 space-y-1">
//                                 <li>• Bank details are encrypted using AES-256 encryption</li>
//                                 <li>• Payments typically processed within 24 hours of acceptance</li>
//                                 <li>• We will send payment confirmation via email</li>
//                                 <li>• For security, payment will be sent to the account holder name provided</li>
//                               </ul>
//                             </div>
//                           </div>
//                         </div>
//                       </div>
//                     )}

//                     {/* Additional Notes */}
//                     <div>
//                       <label className="block text-sm font-medium text-emerald-900 mb-2">
//                         Additional Notes (Optional)
//                       </label>
//                       <textarea
//                         value={formData.notes}
//                         onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
//                         rows={3}
//                         className="w-full px-4 py-2.5 border border-emerald-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-emerald-900"
//                         placeholder="Any special instructions or additional information..."
//                       />
//                     </div>
//                   </div>
//                 </div>

//                 {/* Important Notice */}
//                 <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 flex items-start space-x-3">
//                   <AlertCircle className="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" />
//                   <div className="text-sm text-amber-800">
//                     <strong>Important:</strong> All bank details are securely encrypted. Please ensure your account details are correct. BRM Metals is not liable for payments sent to incorrect accounts. Payments are typically processed within 24 hours of acceptance.
//                   </div>
//                 </div>

//                 {/* Navigation Buttons */}
//                 <div className="flex flex-col sm:flex-row gap-4">
//                   <Button
//                     type="button"
//                     variant="outline"
//                     style={{
//                       borderColor: '#d4af37',
//                       color: '#1a472a'
//                     }}
//                     onClick={() => router.push('/sell')}
//                     className="flex-1"
//                   >
//                     <ArrowLeft className="w-4 h-4 mr-2" />
//                     Back to Calculator
//                   </Button>
//                   <Button
//                     type="submit"
//                     disabled={loading}
//                     style={{
//                       backgroundColor: '#d4af37',
//                       color: '#1a472a'
//                     }}
//                     className="flex-1 hover:bg-amber-500"
//                   >
//                     {loading ? (
//                       <>
//                         <Loader2 className="w-4 h-4 mr-2 animate-spin" />
//                         Processing...
//                       </>
//                     ) : (
//                       <>
//                         Next: Choose Shipping Method
//                         <ArrowRight className="w-4 h-4 ml-2" />
//                       </>
//                     )}
//                   </Button>
//                 </div>
//               </form>
//             </div>
//           </div>
//         </div>
//       </section>
//     </MainLayout>
//   );
// }
