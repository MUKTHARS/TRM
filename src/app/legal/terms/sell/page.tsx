'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, FileText, Scale, AlertTriangle, CheckCircle, Package, CreditCard, Truck, RefreshCw, Shield, XCircle, Mail, DollarSign, Gem, Send, ChevronDown, ChevronUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import MainLayout from '@/components/layout/main-layout';

export default function SellTermsPage() {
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
    section12: true,
    section13: true,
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
                Selling Services Terms and Conditions
              </span>
            </h1>
            <p className="text-xl text-white leading-relaxed max-w-3xl mx-auto">
              These Terms and Conditions explain how customers may sell precious metals to Titan Forge Metals Ltd through our services. Please read them carefully before submitting or sending any items to us. By using our services or sending metals for valuation or sale, you agree to be bound by these Terms and Conditions.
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
                section12: true,
                section13: true,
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
                section12: false,
                section13: false,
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
            {/* 1. Company Information */}
            <div className="bg-gradient-to-r from-emerald-50 to-white rounded-2xl mb-8 border border-emerald-100 overflow-hidden">
              <div
                className="flex items-center justify-between p-8 cursor-pointer hover:bg-emerald-100/50 transition-colors"
                onClick={() => toggleSection('section1')}
              >
                <div className="flex items-center">
                  <Scale className="w-8 h-8 text-amber-500 mr-3" />
                  <h2 className="text-2xl font-bold text-emerald-900 m-0">1. Company Information</h2>
                </div>
                <div className="text-amber-500">
                  {openSections.section1 ? <ChevronUp className="w-6 h-6" /> : <ChevronDown className="w-6 h-6" />}
                </div>
              </div>

              {openSections.section1 && (
                <div className="px-8 pb-8 space-y-3">
                  <p className="text-emerald-800 leading-relaxed">
                    Titan Forge Metals Ltd is a precious metals dealer located in Hatton Garden, London, the UK's historic jewellery and bullion trading district.
                  </p>
                  <p className="text-emerald-800 leading-relaxed">
                    Our services include the purchase of precious metals from individuals and businesses through in-person transactions or secure postal services.
                  </p>
                  <p className="text-emerald-800 leading-relaxed">
                    These terms apply to all precious metal sales conducted with Titan Forge Metals Ltd through our website, by post, or at our trading premises.
                  </p>
                </div>
              )}
            </div>

            <div className="space-y-8">
              {/* 2. Eligibility to Use Our Services */}
              <div className="bg-white rounded-xl border border-emerald-100 overflow-hidden">
                <div
                  className="flex items-center justify-between p-6 cursor-pointer hover:bg-emerald-50 transition-colors"
                  onClick={() => toggleSection('section2')}
                >
                  <h2 className="text-2xl font-bold text-emerald-900 flex items-center">
                    <Shield className="w-6 h-6 text-amber-500 mr-2" />
                    2. Eligibility to Use Our Services
                  </h2>
                  <div className="text-amber-500">
                    {openSections.section2 ? <ChevronUp className="w-6 h-6" /> : <ChevronDown className="w-6 h-6" />}
                  </div>
                </div>

                {openSections.section2 && (
                  <div className="p-6 border-t border-emerald-100 space-y-3">
                    <p>By selling metals to Titan Forge Metals Ltd, you confirm that:</p>
                    <ul className="space-y-2 ml-8 list-disc mt-2">
                      <li>You are 18 years of age or older.</li>
                      <li>You have the legal authority to enter into a binding agreement.</li>
                      <li>You are the lawful owner of the items you intend to sell.</li>
                      <li>The metals are not stolen, pledged, or subject to any legal claim.</li>
                      <li>The items are being sold in your personal capacity unless otherwise agreed.</li>
                      <li>All information you provide to us is accurate and truthful.</li>
                    </ul>
                    <p>For transactions above certain values, we may request identity verification documents in order to comply with UK regulations relating to anti-money laundering and responsible trading practices.</p>
                    <p>We may also request proof of purchase or ownership where necessary.</p>
                  </div>
                )}
              </div>

              {/* 3. How a Sale Agreement is Formed */}
              <div className="bg-white rounded-xl border border-emerald-100 overflow-hidden">
                <div
                  className="flex items-center justify-between p-6 cursor-pointer hover:bg-emerald-50 transition-colors"
                  onClick={() => toggleSection('section3')}
                >
                  <h2 className="text-2xl font-bold text-emerald-900 flex items-center">
                    <FileText className="w-6 h-6 text-amber-500 mr-2" />
                    3. How a Sale Agreement is Formed
                  </h2>
                  <div className="text-amber-500">
                    {openSections.section3 ? <ChevronUp className="w-6 h-6" /> : <ChevronDown className="w-6 h-6" />}
                  </div>
                </div>

                {openSections.section3 && (
                  <div className="p-6 border-t border-emerald-100 space-y-3">
                    <p><span className="font-semibold">3.1 Initial Submission</span> — Customers wishing to sell precious metals may submit details through our website, by contacting us directly, or by visiting our premises. You may be asked to provide estimated weight, metal type, and purity (carat) when submitting your items for valuation.</p>
                    <p><span className="font-semibold">3.2 Indicative Price</span> — Based on the information provided, we may give an indicative price estimate for your items. This estimate is for guidance only and does not represent a final purchase price.</p>
                    <p><span className="font-semibold">3.3 Market Pricing</span> — Precious metal prices are calculated according to international market rates, including benchmark prices published by organisations such as the London Bullion Market Association. Final payment amounts will depend on: the verified purity of the metal, the confirmed weight, and the prevailing market price at the time of assessment.</p>
                    <p><span className="font-semibold">3.4 Final Offer</span> — Once your metals have been received and professionally tested, we will make a final purchase offer based on the confirmed characteristics of the metal. You may either accept the offer and proceed with payment, or decline the offer and request the return of your items.</p>
                    <p><span className="font-semibold">3.5</span> By choosing to sell to us, you agree to enter into a contract governed by these terms and conditions.</p>
                  </div>
                )}
              </div>

              {/* 4. Sending Metals to Us */}
              <div className="bg-white rounded-xl border border-emerald-100 overflow-hidden">
                <div
                  className="flex items-center justify-between p-6 cursor-pointer hover:bg-emerald-50 transition-colors"
                  onClick={() => toggleSection('section4')}
                >
                  <h2 className="text-2xl font-bold text-emerald-900 flex items-center">
                    <Send className="w-6 h-6 text-amber-500 mr-2" />
                    4. Sending Metals to Us
                  </h2>
                  <div className="text-amber-500">
                    {openSections.section4 ? <ChevronUp className="w-6 h-6" /> : <ChevronDown className="w-6 h-6" />}
                  </div>
                </div>

                {openSections.section4 && (
                  <div className="p-6 border-t border-emerald-100 space-y-3">
                    <p>Customers may send their items to Titan Forge Metals Ltd using one of the following methods:</p>
                    <p><span className="font-semibold">4.1 In-Person Visit</span> — Customers are welcome to bring their items directly to our trading office in Hatton Garden for immediate evaluation.</p>
                    <p><span className="font-semibold">4.2 Postal Service</span> — Items may also be sent to us securely using postal or courier services. If you are sending items by post, it is your responsibility to ensure that: the parcel is securely packaged; the correct address is used; the parcel includes your reference details or enquiry number; and adequate insurance and tracking are obtained. For high-value items we strongly recommend using a tracked and insured delivery service such as Royal Mail Special Delivery.</p>
                    <p><span className="font-semibold">4.3 Parcel Condition</span> — We reserve the right to refuse or report parcels that appear to have been tampered with, damaged, or opened during transit.</p>
                  </div>
                )}
              </div>

              {/* 5. Metal Testing and Assessment */}
              <div className="bg-white rounded-xl border border-emerald-100 overflow-hidden">
                <div
                  className="flex items-center justify-between p-6 cursor-pointer hover:bg-emerald-50 transition-colors"
                  onClick={() => toggleSection('section5')}
                >
                  <h2 className="text-2xl font-bold text-emerald-900 flex items-center">
                    <Gem className="w-6 h-6 text-amber-500 mr-2" />
                    5. Metal Testing and Assessment
                  </h2>
                  <div className="text-amber-500">
                    {openSections.section5 ? <ChevronUp className="w-6 h-6" /> : <ChevronDown className="w-6 h-6" />}
                  </div>
                </div>

                {openSections.section5 && (
                  <div className="p-6 border-t border-emerald-100 space-y-3">
                    <p>Once your items are received, our specialists will evaluate them using professional methods. This process may include:</p>
                    <ul className="space-y-2 ml-8 list-disc">
                      <li>XRF testing</li>
                      <li>Acid testing</li>
                      <li>Weight verification</li>
                      <li>Separation of stones or non-precious materials</li>
                    </ul>
                    <p>To accurately determine metal purity, some procedures may involve minor physical alteration, including filing or dismantling of items.</p>
                    <p>By submitting your metals for evaluation, you acknowledge that such testing may scratch, alter, or separate components of the item. These procedures are necessary for accurate valuation.</p>
                  </div>
                )}
              </div>

              {/* 6. Payment Process */}
              <div className="bg-white rounded-xl border border-emerald-100 overflow-hidden">
                <div
                  className="flex items-center justify-between p-6 cursor-pointer hover:bg-emerald-50 transition-colors"
                  onClick={() => toggleSection('section6')}
                >
                  <h2 className="text-2xl font-bold text-emerald-900 flex items-center">
                    <CreditCard className="w-6 h-6 text-amber-500 mr-2" />
                    6. Payment Process
                  </h2>
                  <div className="text-amber-500">
                    {openSections.section6 ? <ChevronUp className="w-6 h-6" /> : <ChevronDown className="w-6 h-6" />}
                  </div>
                </div>

                {openSections.section6 && (
                  <div className="p-6 border-t border-emerald-100 space-y-3">
                    <p>Once the metal has been tested and you have accepted our purchase offer, payment will be issued promptly.</p>
                    <p>Payments may be made via:</p>
                    <ul className="space-y-2 ml-8 list-disc">
                      <li>UK bank transfer</li>
                      <li>Other mutually agreed payment methods</li>
                    </ul>
                    <p>Payment is typically processed on the same working day once the offer has been accepted and verified.</p>
                  </div>
                )}
              </div>

              {/* 7. Offer Rejection and Return of Items */}
              <div className="bg-white rounded-xl border border-emerald-100 overflow-hidden">
                <div
                  className="flex items-center justify-between p-6 cursor-pointer hover:bg-emerald-50 transition-colors"
                  onClick={() => toggleSection('section7')}
                >
                  <h2 className="text-2xl font-bold text-emerald-900 flex items-center">
                    <RefreshCw className="w-6 h-6 text-amber-500 mr-2" />
                    7. Offer Rejection and Return of Items
                  </h2>
                  <div className="text-amber-500">
                    {openSections.section7 ? <ChevronUp className="w-6 h-6" /> : <ChevronDown className="w-6 h-6" />}
                  </div>
                </div>

                {openSections.section7 && (
                  <div className="p-6 border-t border-emerald-100 space-y-3">
                    <p>If you decide not to accept our offer:</p>
                    <ul className="space-y-2 ml-8 list-disc">
                      <li>Your metals will be returned to you using a secure tracked delivery service.</li>
                      <li>Returns will usually be processed within a few working days.</li>
                      <li>Customers must confirm rejection of the offer within a reasonable timeframe once notified.</li>
                    </ul>
                  </div>
                )}
              </div>

              {/* 8. Ownership and Risk */}
              <div className="bg-white rounded-xl border border-emerald-100 overflow-hidden">
                <div
                  className="flex items-center justify-between p-6 cursor-pointer hover:bg-emerald-50 transition-colors"
                  onClick={() => toggleSection('section8')}
                >
                  <h2 className="text-2xl font-bold text-emerald-900 flex items-center">
                    <Shield className="w-6 h-6 text-amber-500 mr-2" />
                    8. Ownership and Risk
                  </h2>
                  <div className="text-amber-500">
                    {openSections.section8 ? <ChevronUp className="w-6 h-6" /> : <ChevronDown className="w-6 h-6" />}
                  </div>
                </div>

                {openSections.section8 && (
                  <div className="p-6 border-t border-emerald-100 space-y-3">
                    <p>You remain the legal owner of your metals until you accept our purchase offer and payment has been processed. Once a sale is completed, ownership of the metal transfers to Titan Forge Metals Ltd.</p>
                    <p>If your items are returned to you, responsibility transfers back to you once the parcel is handed over to the delivery carrier.</p>
                  </div>
                )}
              </div>

              {/* 9. Insurance and Parcels in Transit */}
              <div className="bg-white rounded-xl border border-emerald-100 overflow-hidden">
                <div
                  className="flex items-center justify-between p-6 cursor-pointer hover:bg-emerald-50 transition-colors"
                  onClick={() => toggleSection('section9')}
                >
                  <h2 className="text-2xl font-bold text-emerald-900 flex items-center">
                    <Package className="w-6 h-6 text-amber-500 mr-2" />
                    9. Insurance and Parcels in Transit
                  </h2>
                  <div className="text-amber-500">
                    {openSections.section9 ? <ChevronUp className="w-6 h-6" /> : <ChevronDown className="w-6 h-6" />}
                  </div>
                </div>

                {openSections.section9 && (
                  <div className="p-6 border-t border-emerald-100 space-y-3">
                    <p>Customers sending metals by post should ensure that their parcel is fully insured for the value of its contents.</p>
                    <p>Titan Forge Metals Ltd cannot be held responsible for:</p>
                    <ul className="space-y-2 ml-8 list-disc">
                      <li>parcels lost during transit to our premises</li>
                      <li>damage caused before the parcel reaches us</li>
                      <li>issues arising from courier services</li>
                    </ul>
                    <p>Any claims relating to lost parcels must be made directly with the courier used. Where necessary, we may assist by providing relevant documentation to support a courier claim.</p>
                  </div>
                )}
              </div>

              {/* 10. Precious Metals We Purchase */}
              <div className="bg-white rounded-xl border border-emerald-100 overflow-hidden">
                <div
                  className="flex items-center justify-between p-6 cursor-pointer hover:bg-emerald-50 transition-colors"
                  onClick={() => toggleSection('section10')}
                >
                  <h2 className="text-2xl font-bold text-emerald-900 flex items-center">
                    <Gem className="w-6 h-6 text-amber-500 mr-2" />
                    10. Precious Metals We Purchase
                  </h2>
                  <div className="text-amber-500">
                    {openSections.section10 ? <ChevronUp className="w-6 h-6" /> : <ChevronDown className="w-6 h-6" />}
                  </div>
                </div>

                {openSections.section10 && (
                  <div className="p-6 border-t border-emerald-100 space-y-3">
                    <p>Titan Forge Metals Ltd purchases the following metals:</p>
                    <ul className="space-y-2 ml-8 list-disc">
                      <li>Gold</li>
                      <li>Silver</li>
                      <li>Platinum</li>
                      <li>Palladium</li>
                    </ul>
                    <p>Items containing non-precious materials such as stones, synthetic elements, or base metals may have these components removed during testing. Such materials typically have no scrap metal value and may not be returned unless specifically requested.</p>
                  </div>
                )}
              </div>

              {/* 11. Personal Data */}
              <div className="bg-white rounded-xl border border-emerald-100 overflow-hidden">
                <div
                  className="flex items-center justify-between p-6 cursor-pointer hover:bg-emerald-50 transition-colors"
                  onClick={() => toggleSection('section11')}
                >
                  <h2 className="text-2xl font-bold text-emerald-900 flex items-center">
                    <FileText className="w-6 h-6 text-amber-500 mr-2" />
                    11. Personal Data
                  </h2>
                  <div className="text-amber-500">
                    {openSections.section11 ? <ChevronUp className="w-6 h-6" /> : <ChevronDown className="w-6 h-6" />}
                  </div>
                </div>

                {openSections.section11 && (
                  <div className="p-6 border-t border-emerald-100 space-y-3">
                    <p>Any personal information provided to Titan Forge Metals Ltd will be handled in accordance with UK data protection laws. Your information will only be used for: processing your transaction, communicating with you regarding your items, and completing payment.</p>
                    <p>We do not sell or share customer data with third parties except where legally required.</p>
                  </div>
                )}
              </div>

              {/* 12. Limitation of Liability */}
              <div className="bg-white rounded-xl border border-emerald-100 overflow-hidden">
                <div
                  className="flex items-center justify-between p-6 cursor-pointer hover:bg-emerald-50 transition-colors"
                  onClick={() => toggleSection('section12')}
                >
                  <h2 className="text-2xl font-bold text-emerald-900 flex items-center">
                    <AlertTriangle className="w-6 h-6 text-amber-500 mr-2" />
                    12. Limitation of Liability
                  </h2>
                  <div className="text-amber-500">
                    {openSections.section12 ? <ChevronUp className="w-6 h-6" /> : <ChevronDown className="w-6 h-6" />}
                  </div>
                </div>

                {openSections.section12 && (
                  <div className="p-6 border-t border-emerald-100 space-y-3">
                    <p>Our services are intended for private individuals and standard consumer transactions. To the fullest extent permitted by law, Titan Forge Metals Ltd will not be liable for indirect or consequential losses, including loss of profit, business interruption, or opportunity.</p>
                    <p>Nothing in these terms affects your statutory rights under UK consumer protection law.</p>
                  </div>
                )}
              </div>

              {/* 13. General Terms */}
              <div className="bg-white rounded-xl border border-emerald-100 overflow-hidden">
                <div
                  className="flex items-center justify-between p-6 cursor-pointer hover:bg-emerald-50 transition-colors"
                  onClick={() => toggleSection('section13')}
                >
                  <h2 className="text-2xl font-bold text-emerald-900 flex items-center">
                    <Scale className="w-6 h-6 text-amber-500 mr-2" />
                    13. General Terms
                  </h2>
                  <div className="text-amber-500">
                    {openSections.section13 ? <ChevronUp className="w-6 h-6" /> : <ChevronDown className="w-6 h-6" />}
                  </div>
                </div>

                {openSections.section13 && (
                  <div className="p-6 border-t border-emerald-100 space-y-3">
                    <p>If any section of these Terms and Conditions is found to be invalid or unenforceable, the remaining sections will remain fully effective.</p>
                    <p>These Terms and Conditions are governed by the laws of England and Wales, and any disputes will fall under the jurisdiction of the courts of England and Wales.</p>
                  </div>
                )}
              </div>

              {/* Contact Section */}
              <div className="bg-amber-50 rounded-2xl p-8 border border-amber-200 mt-8">
                <div className="flex items-center mb-4">
                  <Mail className="w-8 h-8 text-amber-500 mr-3" />
                  <h2 className="text-2xl font-bold text-emerald-900">Questions About Selling?</h2>
                </div>
                <p className="text-emerald-800 mb-4">
                  If you have any questions about our selling terms and conditions, please contact us:
                </p>
                <p className="text-emerald-800">
                  <strong>Email:</strong> <a href="mailto:admin@titanforgemetals.co.uk" className="text-amber-600 hover:underline">admin@titanforgemetals.co.uk</a><br />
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