'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, FileText, Scale, AlertTriangle, CheckCircle, Package, CreditCard, Truck, RefreshCw, Shield, XCircle, Mail, ChevronDown, ChevronUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import MainLayout from '@/components/layout/main-layout';

export default function PurchaseTermsPage() {
  const [openSections, setOpenSections] = useState({
    section1: true,
    section2: true,
    section3: true,
    section4: true,
    section5: true,
    section6: true,
    section7: true,
    section8: true,
    section9: true,
    section10: true,
    section11: true,
  });

const toggleSection = (section: keyof typeof openSections) => {
  setOpenSections(prev => ({
    ...prev,
    [section]: !prev[section]
  }));
};

  return (
    <MainLayout>
      {/* Hero Section */}
      <section
        className="relative text-white overflow-hidden min-h-[30vh] flex items-center"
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
                Terms and Conditions - Purchases
              </span>
            </h1>
            <p className="text-xl text-white leading-relaxed max-w-3xl mx-auto">
              These Terms and Conditions apply to customers purchasing precious metals from Titan Forge Metals Ltd through our website, by telephone, or at our premises. By placing an order with Titan Forge Metals Ltd, you confirm that you have read and accepted these terms.
            </p>
          </div>
        </div>
      </section>

      {/* Navigation Tabs */}
      <section className="bg-emerald-50 border-b border-emerald-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap justify-center gap-4 py-4">
          </div>
        </div>
      </section>

      {/* Expand/Collapse All Buttons */}
      <div className="bg-white border-b border-emerald-100">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-end gap-3">
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => setOpenSections({
                section1: true,
                section2: true,
                section3: true,
                section4: true,
                section5: true,
                section6: true,
                section7: true,
                section8: true,
                section9: true,
                section10: true,
                section11: true,
              })}
              className="text-emerald-700 border-emerald-300 hover:bg-emerald-50"
            >
              Expand All
            </Button>
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => setOpenSections({
                section1: false,
                section2: false,
                section3: false,
                section4: false,
                section5: false,
                section6: false,
                section7: false,
                section8: false,
                section9: false,
                section10: false,
                section11: false,
              })}
              className="text-emerald-700 border-emerald-300 hover:bg-emerald-50"
            >
              Collapse All
            </Button>
          </div>
        </div>
      </div>

      {/* Terms Content */}
      <section className="py-16 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="prose prose-lg max-w-none">
            {/* 1. About Titan Forge Metals Ltd */}
            <div className="bg-gradient-to-r from-emerald-50 to-white rounded-2xl mb-8 border border-emerald-100 overflow-hidden">
              <div
                className="flex items-center justify-between p-8 cursor-pointer hover:bg-emerald-100/50 transition-colors"
                onClick={() => toggleSection('section1')}
              >
                <div className="flex items-center">
                  <Scale className="w-8 h-8 text-amber-500 mr-3" />
                  <h2 className="text-2xl font-bold text-emerald-900 m-0">1. About Titan Forge Metals Ltd</h2>
                </div>
                <div className="text-amber-500">
                  {openSections.section1 ? <ChevronUp className="w-6 h-6" /> : <ChevronDown className="w-6 h-6" />}
                </div>
              </div>

              {openSections.section1 && (
                <div className="px-8 pb-8 space-y-3">
                  <p className="text-emerald-800 leading-relaxed">
                    Titan Forge Metals Ltd is a precious metals dealer based in Hatton Garden, London. Our business specialises in the buying and selling of precious metals including:
                  </p>
                  <ul className="space-y-1 ml-6 list-disc text-emerald-800">
                    <li>Gold</li>
                    <li>Silver</li>
                    <li>Platinum</li>
                    <li>Palladium</li>
                  </ul>
                  <p className="text-emerald-800 leading-relaxed">
                    Our website and services allow customers to purchase investment metals such as bullion bars, coins, and other precious metal products.
                  </p>
                  <p className="text-emerald-800 leading-relaxed">
                    For enquiries regarding purchases or orders, customers may contact our support team via email or our website contact form.
                  </p>
                </div>
              )}
            </div>

            <div className="space-y-8">
              {/* 2. Placing an Order */}
              <div className="bg-white rounded-xl border border-emerald-100 overflow-hidden">
                <div
                  className="flex items-center justify-between p-6 cursor-pointer hover:bg-emerald-50 transition-colors"
                  onClick={() => toggleSection('section2')}
                >
                  <h2 className="text-2xl font-bold text-emerald-900 flex items-center">
                    <FileText className="w-6 h-6 text-amber-500 mr-2" />
                    2. Placing an Order
                  </h2>
                  <div className="text-amber-500">
                    {openSections.section2 ? <ChevronUp className="w-6 h-6" /> : <ChevronDown className="w-6 h-6" />}
                  </div>
                </div>

                {openSections.section2 && (
                  <div className="p-6 border-t border-emerald-100 space-y-3">
                    <p><span className="font-semibold">2.1 Order Submission</span> — When you place an order with Titan Forge Metals Ltd, you are submitting a request to purchase goods. An order becomes legally binding only once it has been reviewed and accepted by our team.</p>
                    <p><span className="font-semibold">2.2 Order Confirmation</span> — After submitting an order, you will receive confirmation that your order has been received. A contract between you and Titan Forge Metals Ltd is formed only when the order has been accepted and dispatched.</p>
                    <p><span className="font-semibold">2.3 Pricing Errors</span> — In rare situations where a product price is incorrect due to technical or administrative errors, we reserve the right to cancel the order and provide a full refund.</p>
                    <p><span className="font-semibold">2.4 Product Images and Descriptions</span> — Images displayed on our website are provided for illustration purposes only. While we aim to ensure accuracy, slight variations may occur in appearance or packaging.</p>
                    <p><span className="font-semibold">2.5 Order Refusal</span> — Titan Forge Metals Ltd reserves the right to decline or cancel any order at our discretion where necessary.</p>
                    <p><span className="font-semibold">2.6 Applicable Law</span> — All purchase agreements are governed by the laws of England and Wales.</p>
                  </div>
                )}
              </div>

              {/* 3. Pricing and Market Fluctuations */}
              <div className="bg-white rounded-xl border border-emerald-100 overflow-hidden">
                <div
                  className="flex items-center justify-between p-6 cursor-pointer hover:bg-emerald-50 transition-colors"
                  onClick={() => toggleSection('section3')}
                >
                  <h2 className="text-2xl font-bold text-emerald-900 flex items-center">
                    <Package className="w-6 h-6 text-amber-500 mr-2" />
                    3. Pricing and Market Fluctuations
                  </h2>
                  <div className="text-amber-500">
                    {openSections.section3 ? <ChevronUp className="w-6 h-6" /> : <ChevronDown className="w-6 h-6" />}
                  </div>
                </div>

                {openSections.section3 && (
                  <div className="p-6 border-t border-emerald-100 space-y-3">
                    <p>Precious metal prices change constantly due to movements in global markets. All prices listed on our website are based on live market data influenced by international bullion markets such as the London Bullion Market Association.</p>
                    <p>Because of this:</p>
                    <ul className="space-y-2 ml-8 list-disc">
                      <li>prices may change without notice</li>
                      <li>orders must be paid promptly to secure the quoted price</li>
                    </ul>
                    <p>If an order cannot be completed due to market movement or payment issues, Titan Forge Metals Ltd reserves the right to cancel the transaction.</p>
                  </div>
                )}
              </div>

              {/* 4. Identity Verification (KYC & AML) */}
              <div className="bg-white rounded-xl border border-emerald-100 overflow-hidden">
                <div
                  className="flex items-center justify-between p-6 cursor-pointer hover:bg-emerald-50 transition-colors"
                  onClick={() => toggleSection('section4')}
                >
                  <h2 className="text-2xl font-bold text-emerald-900 flex items-center">
                    <Shield className="w-6 h-6 text-amber-500 mr-2" />
                    4. Identity Verification (KYC &amp; AML)
                  </h2>
                  <div className="text-amber-500">
                    {openSections.section4 ? <ChevronUp className="w-6 h-6" /> : <ChevronDown className="w-6 h-6" />}
                  </div>
                </div>

                {openSections.section4 && (
                  <div className="p-6 border-t border-emerald-100 space-y-3">
                    <p>To comply with UK financial regulations, Titan Forge Metals Ltd may request identity verification documents before completing certain transactions. Customers may be required to provide:</p>
                    <ul className="space-y-2 ml-8 list-disc">
                      <li>a valid government-issued ID</li>
                      <li>proof of address</li>
                    </ul>
                    <p>Failure to provide the requested documents within the required timeframe may result in order cancellation and refund of payment.</p>
                    <p>Additional checks may also be carried out where necessary to comply with anti-money laundering regulations.</p>
                  </div>
                )}
              </div>

              {/* 5. Payment */}
              <div className="bg-white rounded-xl border border-emerald-100 overflow-hidden">
                <div
                  className="flex items-center justify-between p-6 cursor-pointer hover:bg-emerald-50 transition-colors"
                  onClick={() => toggleSection('section5')}
                >
                  <h2 className="text-2xl font-bold text-emerald-900 flex items-center">
                    <CreditCard className="w-6 h-6 text-amber-500 mr-2" />
                    5. Payment
                  </h2>
                  <div className="text-amber-500">
                    {openSections.section5 ? <ChevronUp className="w-6 h-6" /> : <ChevronDown className="w-6 h-6" />}
                  </div>
                </div>

                {openSections.section5 && (
                  <div className="p-6 border-t border-emerald-100 space-y-3">
                    <p>Full payment must be made before any goods are dispatched. We accept payment through approved secure payment methods offered on our website.</p>
                    <p>Orders will only be processed once payment has been successfully confirmed.</p>
                  </div>
                )}
              </div>

              {/* 6. Delivery and Shipping */}
              <div className="bg-white rounded-xl border border-emerald-100 overflow-hidden">
                <div
                  className="flex items-center justify-between p-6 cursor-pointer hover:bg-emerald-50 transition-colors"
                  onClick={() => toggleSection('section6')}
                >
                  <h2 className="text-2xl font-bold text-emerald-900 flex items-center">
                    <Truck className="w-6 h-6 text-amber-500 mr-2" />
                    6. Delivery and Shipping
                  </h2>
                  <div className="text-amber-500">
                    {openSections.section6 ? <ChevronUp className="w-6 h-6" /> : <ChevronDown className="w-6 h-6" />}
                  </div>
                </div>

                {openSections.section6 && (
                  <div className="p-6 border-t border-emerald-100 space-y-3">
                    <p><span className="font-semibold">6.1 Dispatch Time</span> — Orders are usually dispatched within 24 hours, subject to product availability. Dispatch dates are estimates and may occasionally change.</p>
                    <p><span className="font-semibold">6.2 Delivery Time</span> — Standard delivery typically takes 2–3 working days after dispatch unless a faster delivery service has been selected.</p>
                    <p><span className="font-semibold">6.3 Multiple Shipments</span> — Orders containing multiple items may be delivered in separate packages if required.</p>
                    <p><span className="font-semibold">6.4 Delivery Locations</span> — We currently deliver to mainland Great Britain and Northern Ireland. Unfortunately, we are unable to deliver to the Channel Islands.</p>
                    <p><span className="font-semibold">6.5 Delivery Address</span> — Goods will be delivered to the address provided when placing the order. Customers are responsible for ensuring that someone is available to receive the delivery safely.</p>
                    <p><span className="font-semibold">6.6 Responsibility for Deliveries</span> — Titan Forge Metals Ltd cannot accept responsibility for deliveries made to shared accommodation, workplaces, PO boxes, or redirected addresses once they have been confirmed as delivered by the courier.</p>
                    <p><span className="font-semibold">6.7 Checking Your Order</span> — Please check your items upon delivery. If any items are missing, damaged, or incorrect, you must notify us within 7 days of receiving your order.</p>
                    <p><span className="font-semibold">6.8 Delays Beyond Our Control</span> — Occasionally deliveries may be delayed due to circumstances beyond our control such as severe weather, transport disruptions, accidents, or supplier issues. While we will do our best to resolve the situation quickly, we cannot be held responsible for delays caused by such events.</p>
                  </div>
                )}
              </div>

              {/* 7. Order Cancellation */}
              <div className="bg-white rounded-xl border border-emerald-100 overflow-hidden">
                <div
                  className="flex items-center justify-between p-6 cursor-pointer hover:bg-emerald-50 transition-colors"
                  onClick={() => toggleSection('section7')}
                >
                  <h2 className="text-2xl font-bold text-emerald-900 flex items-center">
                    <RefreshCw className="w-6 h-6 text-amber-500 mr-2" />
                    7. Order Cancellation
                  </h2>
                  <div className="text-amber-500">
                    {openSections.section7 ? <ChevronUp className="w-6 h-6" /> : <ChevronDown className="w-6 h-6" />}
                  </div>
                </div>

                {openSections.section7 && (
                  <div className="p-6 border-t border-emerald-100 space-y-3">
                    <p>Due to the nature of precious metals trading, prices fluctuate based on financial markets. For this reason, purchases of bullion products may be exempt from standard cancellation rights under UK distance selling regulations.</p>
                    <p>If a customer requests cancellation after placing an order, Titan Forge Metals Ltd may apply a cancellation fee to cover administrative costs and potential market losses resulting from price changes.</p>
                  </div>
                )}
              </div>

              {/* 8. Faulty or Damaged Items */}
              <div className="bg-white rounded-xl border border-emerald-100 overflow-hidden">
                <div
                  className="flex items-center justify-between p-6 cursor-pointer hover:bg-emerald-50 transition-colors"
                  onClick={() => toggleSection('section8')}
                >
                  <h2 className="text-2xl font-bold text-emerald-900 flex items-center">
                    <AlertTriangle className="w-6 h-6 text-amber-500 mr-2" />
                    8. Faulty or Damaged Items
                  </h2>
                  <div className="text-amber-500">
                    {openSections.section8 ? <ChevronUp className="w-6 h-6" /> : <ChevronDown className="w-6 h-6" />}
                  </div>
                </div>

                {openSections.section8 && (
                  <div className="p-6 border-t border-emerald-100 space-y-3">
                    <p>If you receive an item that appears damaged or defective, please contact our team as soon as possible. Customers may be asked to provide photographs of the issue so that we can review the matter quickly.</p>
                    <p>Where a product is confirmed to be faulty or not as described, we will arrange either:</p>
                    <ul className="space-y-2 ml-8 list-disc">
                      <li>a replacement product, or</li>
                      <li>a refund once the item has been returned and inspected.</li>
                    </ul>
                  </div>
                )}
              </div>

              {/* 9. Investment Bullion Products */}
              <div className="bg-white rounded-xl border border-emerald-100 overflow-hidden">
                <div
                  className="flex items-center justify-between p-6 cursor-pointer hover:bg-emerald-50 transition-colors"
                  onClick={() => toggleSection('section9')}
                >
                  <h2 className="text-2xl font-bold text-emerald-900 flex items-center">
                    <CheckCircle className="w-6 h-6 text-amber-500 mr-2" />
                    9. Investment Bullion Products
                  </h2>
                  <div className="text-amber-500">
                    {openSections.section9 ? <ChevronUp className="w-6 h-6" /> : <ChevronDown className="w-6 h-6" />}
                  </div>
                </div>

                {openSections.section9 && (
                  <div className="p-6 border-t border-emerald-100 space-y-3">
                    <p>Products sold as investment bullion may include coins or bars that show minor marks or wear consistent with bullion trading. Such cosmetic wear does not affect the intrinsic metal value and will not normally be considered a product defect.</p>
                    <p>Returns based solely on aesthetic condition will generally not be accepted unless the product is significantly damaged or incorrectly described.</p>
                  </div>
                )}
              </div>

              {/* 10. Liability */}
              <div className="bg-white rounded-xl border border-emerald-100 overflow-hidden">
                <div
                  className="flex items-center justify-between p-6 cursor-pointer hover:bg-emerald-50 transition-colors"
                  onClick={() => toggleSection('section10')}
                >
                  <h2 className="text-2xl font-bold text-emerald-900 flex items-center">
                    <XCircle className="w-6 h-6 text-amber-500 mr-2" />
                    10. Liability
                  </h2>
                  <div className="text-amber-500">
                    {openSections.section10 ? <ChevronUp className="w-6 h-6" /> : <ChevronDown className="w-6 h-6" />}
                  </div>
                </div>

                {openSections.section10 && (
                  <div className="p-6 border-t border-emerald-100 space-y-3">
                    <p>Titan Forge Metals Ltd will not be responsible for indirect losses such as:</p>
                    <ul className="space-y-2 ml-8 list-disc">
                      <li>loss of profits</li>
                      <li>business interruption</li>
                      <li>financial losses caused by market fluctuations</li>
                    </ul>
                    <p>Our liability for any claim relating to purchased goods will be limited to the total purchase price paid for the product. Nothing in these Terms affects your statutory rights under UK consumer law.</p>
                  </div>
                )}
              </div>

              {/* 11. Website Disclaimer */}
              <div className="bg-white rounded-xl border border-emerald-100 overflow-hidden">
                <div
                  className="flex items-center justify-between p-6 cursor-pointer hover:bg-emerald-50 transition-colors"
                  onClick={() => toggleSection('section11')}
                >
                  <h2 className="text-2xl font-bold text-emerald-900 flex items-center">
                    <Shield className="w-6 h-6 text-amber-500 mr-2" />
                    11. Website Disclaimer
                  </h2>
                  <div className="text-amber-500">
                    {openSections.section11 ? <ChevronUp className="w-6 h-6" /> : <ChevronDown className="w-6 h-6" />}
                  </div>
                </div>

                {openSections.section11 && (
                  <div className="p-6 border-t border-emerald-100 space-y-3">
                    <p>The information provided on our website is intended for general guidance only. While we aim to keep all product information accurate and up to date, we cannot guarantee that all information will always be completely accurate or current.</p>
                    <p>Titan Forge Metals Ltd reserves the right to update, modify, or remove website content at any time without prior notice.</p>
                    <p>Links to third-party websites are provided for convenience only, and Titan Forge Metals Ltd accepts no responsibility for the content or policies of external websites.</p>
                  </div>
                )}
              </div>

              {/* Contact Section */}
              <div className="bg-amber-50 rounded-2xl p-8 border border-amber-200 mt-8">
                <div className="flex items-center mb-4">
                  <Mail className="w-8 h-8 text-amber-500 mr-3" />
                  <h2 className="text-2xl font-bold text-emerald-900">Questions?</h2>
                </div>
                <p className="text-emerald-800 mb-4">
                  If you have any questions about our purchase terms and conditions, please contact us:
                </p>
                <p className="text-emerald-800">
                  <strong>Email:</strong> <a href="mailto:admin@titanforgemetals.co.uk" className="text-amber-600 hover:underline">admin@titanforgemetals.co.uk</a><br />
                  <strong>Phone:</strong> Monday to Friday, 9am–4pm<br />
                  <strong>Address:</strong> 1st Floor, Suite 8A, 34-35 Hatton Garden, London EC1N 8DX
                </p>
              </div>

              <div className="text-center pt-8 border-t border-emerald-200">
                <p className="text-emerald-700 mb-6">
                  <strong>Last Updated:</strong> January 2024
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Button variant="default" className="bg-amber-500 hover:bg-amber-600 text-white" asChild>
                    <Link href="/contact">
                      Contact Us
                      <ArrowRight className="ml-2 w-4 h-4" />
                    </Link>
                  </Button>
                  <Button variant="outline" className="border-emerald-300 text-emerald-900 hover:bg-emerald-50 font-medium" asChild>
                    <Link href="/legal/privacy">
                      Privacy Policy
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