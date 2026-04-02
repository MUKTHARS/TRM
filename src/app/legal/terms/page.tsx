'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, FileText, Scale, AlertTriangle, CheckCircle, ShoppingCart, PoundSterling } from 'lucide-react';
import { Button } from '@/components/ui/button';
import MainLayout from '@/components/layout/main-layout';

export default function TermsOfServicePage() {
  return (
    <MainLayout>
      {/* Hero Section */}
      <section
        className="relative text-white overflow-hidden min-h-[40vh] flex items-center"
        style={{
          background: `
            linear-gradient(135deg, #0D5C3D 0%, #0A4A32 20%, #083928 40%, #06281E 60%, #041814 80%, #020D09 100%),
            radial-gradient(ellipse at top right, rgba(212, 175, 55, 0.25) 0%, transparent 50%),
            radial-gradient(ellipse at bottom left, rgba(212, 175, 55, 0.2) 0%, transparent 50%)
          `
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-900/20 via-transparent to-emerald-900/25"></div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-6">
              <span className="block bg-gradient-to-r from-emerald-400 via-amber-200 to-white bg-clip-text text-transparent font-serif">
                Terms of Service
              </span>
            </h1>
            <p className="text-xl text-white leading-relaxed max-w-3xl mx-auto">
              Please read these terms carefully before using our precious metals trading platform.
            </p>
          </div>
        </div>
      </section>

      {/* Terms Content */}
      <section className="py-24 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="prose prose-lg max-w-none">
            <div className="bg-gradient-to-r from-emerald-50 to-white rounded-2xl p-8 mb-12 border border-emerald-100">
              <div className="flex items-center mb-4">
                <Scale className="w-8 h-8 text-amber-500 mr-3" />
                <h2 className="text-2xl font-bold text-emerald-900 m-0">Our Customer Guarantee</h2>
              </div>
              <p className="text-emerald-800 leading-relaxed mb-3">
                At Titan Forge Metals Ltd, our priority is to provide a reliable and transparent service so our customers can buy and sell precious metals with confidence. We aim to make every transaction simple and secure.
              </p>
              <p className="text-emerald-800 leading-relaxed m-0">
                If you are not completely satisfied with a purchased item, we offer a straightforward return policy. Except for earrings (which cannot be returned for hygiene reasons), items purchased from us may be returned or exchanged within 28 days of the purchase date, provided they remain unused and in their original condition.
              </p>
            </div>

            {/* Service Selection Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
              <Link href="/legal/terms/purchase" className="group">
                <div className="bg-gradient-to-br from-emerald-50 to-white rounded-2xl p-8 border border-emerald-200 hover:border-amber-400 transition-all duration-300 hover:shadow-xl">
                  <div className="flex items-center mb-4">
                    <ShoppingCart className="w-10 h-10 text-amber-500 mr-3" />
                    <h3 className="text-2xl font-bold text-emerald-900">Purchase Terms</h3>
                  </div>
                  <p className="text-emerald-700 mb-6">
                    Terms and conditions for purchasing precious metals from Titan Forge Metals. Including ordering, delivery, 
                    payment, and returns policies.
                  </p>
                  <div className="flex items-center text-amber-600 group-hover:text-amber-700 font-semibold">
                    View Purchase Terms
                    <ArrowRight className="ml-2 w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </div>
                </div>
              </Link>

              <Link href="/legal/terms/sell" className="group">
                <div className="bg-gradient-to-br from-emerald-50 to-white rounded-2xl p-8 border border-emerald-200 hover:border-amber-400 transition-all duration-300 hover:shadow-xl">
                  <div className="flex items-center mb-4">
                    <PoundSterling className="w-10 h-10 text-amber-500 mr-3" />
                    <h3 className="text-2xl font-bold text-emerald-900">Selling Terms</h3>
                  </div>
                  <p className="text-emerald-700 mb-6">
                    Terms and conditions for selling precious metals to Titan Forge Metals. Including valuation, shipping,
                    payment, and processing policies.
                  </p>
                  <div className="flex items-center text-amber-600 group-hover:text-amber-700 font-semibold">
                    View Selling Terms
                    <ArrowRight className="ml-2 w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </div>
                </div>
              </Link>
            </div>

            <div className="space-y-12">
              {/* 1. About Titan Forge Metals Ltd */}
              <div>
                <h2 className="text-3xl font-bold text-emerald-900 mb-6 flex items-center">
                  <Scale className="w-8 h-8 text-amber-500 mr-3" />
                  1. About Titan Forge Metals Ltd
                </h2>
                <div className="bg-white rounded-xl p-6 border border-emerald-100 space-y-3">
                  <p className="text-emerald-800 leading-relaxed">
                    Titan Forge Metals Ltd is a precious metals trading business based in Hatton Garden, London — the UK's well-known jewellery and gold trading district.
                  </p>
                  <p className="text-emerald-800 leading-relaxed">Our company specialises in buying and selling precious metals including:</p>
                  <ul className="space-y-2 ml-6">
                    {['Gold', 'Silver', 'Platinum', 'Palladium'].map((metal, i) => (
                      <li key={i} className="flex items-center">
                        <CheckCircle className="w-4 h-4 text-amber-500 mr-3 flex-shrink-0" />
                        <span className="text-emerald-800">{metal}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="text-emerald-800 leading-relaxed">
                    These Terms and Conditions apply to all services and products provided through our business and website. References to "Titan Forge Metals", "we", "us", or "our" refer to Titan Forge Metals Ltd.
                  </p>
                  <p className="text-emerald-800 leading-relaxed">
                    For enquiries regarding our services, customers may contact us directly via our website or email.
                  </p>
                </div>
              </div>

              {/* 2. Forming a Contract */}
              <div>
                <h2 className="text-3xl font-bold text-emerald-900 mb-6 flex items-center">
                  <FileText className="w-8 h-8 text-amber-500 mr-3" />
                  2. Forming a Contract
                </h2>
                <div className="bg-white rounded-xl p-6 border border-emerald-100 space-y-3">
                  <p><span className="font-semibold">2.1 Order Placement</span> — When you place an order through our website or with our team, you are submitting an offer to purchase goods from Titan Forge Metals Ltd.</p>
                  <p><span className="font-semibold">2.2 Order Confirmation</span> — Once your order has been received, we will send confirmation that your order request has been recorded. A binding contract will only be formed once payment has been successfully received and the order is accepted by us.</p>
                  <p><span className="font-semibold">2.3 Availability &amp; Pricing</span> — In rare situations where an item is unavailable or an incorrect price has been listed, we reserve the right to cancel or amend the order. Customers will be notified as soon as possible in such cases.</p>
                  <p><span className="font-semibold">2.4 Information Accuracy</span> — While we make every effort to ensure accuracy, all descriptions, prices, and information are provided in good faith and may occasionally be subject to minor variation.</p>
                  <p><span className="font-semibold">2.5 Governing Law</span> — All contracts and transactions are governed by the laws of England and Wales.</p>
                  <p><span className="font-semibold">2.6 Acceptance of Terms</span> — By placing an order with Titan Forge Metals Ltd, you confirm that you have read and accepted these Terms and Conditions along with our Privacy Policy and Website Terms of Use.</p>
                </div>
              </div>

              {/* 3. How to Place an Order */}
              <div>
                <h2 className="text-3xl font-bold text-emerald-900 mb-6 flex items-center">
                  <FileText className="w-8 h-8 text-amber-500 mr-3" />
                  3. How to Place an Order
                </h2>
                <div className="bg-white rounded-xl p-6 border border-emerald-100 space-y-3">
                  <p><span className="font-semibold">3.1 Ordering Products</span> — Customers can place orders by selecting a product and adding it to their shopping basket on our website.</p>
                  <p><span className="font-semibold">3.2 Order Review</span> — Items can be removed from your basket before completing the checkout process.</p>
                  <p><span className="font-semibold">3.3 Payment</span> — Full payment must be made at the time of placing the order.</p>
                  <p><span className="font-semibold">3.4 Secure Transactions</span> — We use secure and encrypted payment systems to ensure safe online transactions.</p>
                  <p><span className="font-semibold">3.5 Promotional Prices</span> — Special offers or promotional prices are only valid during the period stated.</p>
                  <p><span className="font-semibold">3.6 Currency</span> — All prices displayed on our website are listed in British Pounds (GBP).</p>
                  <p><span className="font-semibold">3.7 Order Changes</span> — Once an order has been confirmed, it may not always be possible to modify or cancel it. Changes may result in additional charges or delays.</p>
                  <p><span className="font-semibold">3.8 Dispatch Confirmation</span> — Once your order has been dispatched, we will send you an email confirmation with delivery details.</p>
                </div>
              </div>

              {/* 5. Cancellation and Returns */}
              <div>
                <h2 className="text-3xl font-bold text-emerald-900 mb-6 flex items-center">
                  <AlertTriangle className="w-8 h-8 text-amber-500 mr-3" />
                  4. Cancellation and Returns
                </h2>
                <div className="bg-white rounded-xl p-6 border border-emerald-100 space-y-3">
                  <p><span className="font-semibold">4.1 Consumer Returns</span> — Our returns policy applies only to individual customers and may not apply to business purchases.</p>
                  <p><span className="font-semibold">4.2 Return Period</span> — Customers may return eligible items within 14 days from the date of dispatch. Returned items must be: unused, in original condition, and returned with all original packaging and documentation.</p>
                  <p><span className="font-semibold">4.3 Return Shipping</span> — Where applicable, we may provide a prepaid return label. Items should be securely packaged and proof of postage should be retained. If customers choose to use their own shipping method, they are responsible for any costs and should ensure the parcel is fully insured during transit.</p>
                  <p><span className="font-semibold">4.4 Return Address</span> — Returned goods should be sent to the Titan Forge Metals Ltd return address provided at the time of return request.</p>
                  <p><span className="font-semibold">4.5 Refund Processing</span> — Once the returned item has been received and inspected, refunds will be issued promptly using the original payment method.</p>
                </div>
              </div>

              {/* 5. Faulty or Damaged Goods */}
              <div>
                <h2 className="text-3xl font-bold text-emerald-900 mb-6 flex items-center">
                  <AlertTriangle className="w-8 h-8 text-amber-500 mr-3" />
                  5. Faulty or Damaged Goods
                </h2>
                <div className="bg-white rounded-xl p-6 border border-emerald-100 space-y-3">
                  <p><span className="font-semibold">5.1 Reporting Issues</span> — If you believe an item you received is faulty or damaged, please contact our team with details of the issue. Providing photographs may help us resolve the matter more quickly.</p>
                  <p><span className="font-semibold">5.2 Exchanges</span> — If a replacement is required, we will arrange this without unnecessary delay and at no additional cost.</p>
                  <p><span className="font-semibold">5.3 Inspection of Faulty Items</span> — Before sending a replacement item, we may need to receive and inspect the original item to confirm the issue.</p>
                  <p><span className="font-semibold">5.4 Customer Rights</span> — Nothing in these Terms and Conditions affects your statutory rights under UK consumer protection laws.</p>
                </div>
              </div>

              <div className="text-center pt-8 border-t border-emerald-200">
                <p className="text-emerald-700 mb-6">
                  <strong>Last Updated:</strong> January 2024
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Button variant="default" className="bg-amber-500 hover:bg-amber-600 text-white" asChild>
                    <Link href="/contact">
                      Contact Legal Team
                      <ArrowRight className="ml-2 w-4 h-4" />
                    </Link>
                  </Button>
                  <Button variant="outline" className="border-emerald-300 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-900" asChild>
                    <Link href="/legal/privacy">
                      View Privacy Policy
                    </Link>
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </MainLayout>
  );
}