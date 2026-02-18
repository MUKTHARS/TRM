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
              Terms and Conditions – Sales. Please read these Terms and Conditions carefully for BRM Metals Limited ('BRML') which apply in respect of precious Metal buying services offered via our website; http://www.brmmetals.co.uk/.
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
{/* ///////////////////////////////// */}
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
            {/* 1. Information about us */}
            <div className="bg-gradient-to-r from-emerald-50 to-white rounded-2xl mb-8 border border-emerald-100 overflow-hidden">
              <div 
                className="flex items-center justify-between p-8 cursor-pointer hover:bg-emerald-100/50 transition-colors"
                onClick={() => toggleSection('section1')}
              >
                <div className="flex items-center">
                  <Scale className="w-8 h-8 text-amber-500 mr-3" />
                  <h2 className="text-2xl font-bold text-emerald-900 m-0">1. Information about us</h2>
                </div>
                <div className="text-amber-500">
                  {openSections.section1 ? <ChevronUp className="w-6 h-6" /> : <ChevronDown className="w-6 h-6" />}
                </div>
              </div>
              
              {openSections.section1 && (
                <div className="px-8 pb-8">
                  <p className="text-emerald-800 leading-relaxed">
                    www.brmmetals.co.uk is a site operated by BRM Metals Ltd whose registered office is at 1st Floor, Suite 8A, 34-35 Hatton Garden, London EC1N 8DX. We are registered in England and Wales, Company No: 15006340, Our VAT number is 448421587. Our email address is <a href="mailto:admin@brmmetals.co.uk" className="text-amber-600 hover:underline">admin@brmmetals.co.uk</a>
                  </p>
                </div>
              )}
            </div>

            <div className="space-y-8">
              {/* 2. Restrictions on using the Services */}
              <div className="bg-white rounded-xl border border-emerald-100 overflow-hidden">
                <div 
                  className="flex items-center justify-between p-6 cursor-pointer hover:bg-emerald-50 transition-colors"
                  onClick={() => toggleSection('section2')}
                >
                  <h2 className="text-2xl font-bold text-emerald-900 flex items-center">
                    <Shield className="w-6 h-6 text-amber-500 mr-2" />
                    2. Restrictions on using the Services
                  </h2>
                  <div className="text-amber-500">
                    {openSections.section2 ? <ChevronUp className="w-6 h-6" /> : <ChevronDown className="w-6 h-6" />}
                  </div>
                </div>
                
                {openSections.section2 && (
                  <div className="p-6 border-t border-emerald-100">
                    <p><span className="font-semibold">2.1</span> In using the Services, you warrant that:</p>
                    <ul className="space-y-2 ml-8 list-disc mt-2">
                      <li>You are at least 18 years of age;</li>
                      <li>You are legally able to enter into a binding contact;</li>
                      <li>You are resident in the UK;</li>
                      <li>You have good title to the precious Metals which you intend to sell;</li>
                      <li>Such Metal will be sold free from any liability or adverse claim of any type whatsoever and;</li>
                      <li>You are using the Services privately and in your personal capacity only and not using them for commercial or business purposes (whether directly or indirectly);</li>
                      <li>All information which you submit to us is true and accurate.</li>
                      <li>If the Metal which you intend to sell to us is worth the aggregate amount of £1,000 or more, you agree that you will provide us with proof of identification as we may require this in order to satisfy our legal obligations.</li>
                      <li>We reserve the right to request Proof of Purchase of items when selling to BRM Metals.</li>
                    </ul>
                  </div>
                )}
              </div>

              {/* 3. How the contract is formed? */}
              <div className="bg-white rounded-xl border border-emerald-100 overflow-hidden">
                <div 
                  className="flex items-center justify-between p-6 cursor-pointer hover:bg-emerald-50 transition-colors"
                  onClick={() => toggleSection('section3')}
                >
                  <h2 className="text-2xl font-bold text-emerald-900 flex items-center">
                    <FileText className="w-6 h-6 text-amber-500 mr-2" />
                    3. How the contract is formed?
                  </h2>
                  <div className="text-amber-500">
                    {openSections.section3 ? <ChevronUp className="w-6 h-6" /> : <ChevronDown className="w-6 h-6" />}
                  </div>
                </div>
                
                {openSections.section3 && (
                  <div className="p-6 border-t border-emerald-100 space-y-3">
                    <p><span className="font-semibold">3.1</span> You will be required to complete and submit an online sale form (located at https://brmmetals.co.uk/sell/sell-gold-calculator whereby you will present us with weights and carats of the Metal you are selling.</p>
                    
                    <p><span className="font-semibold">3.2</span> Once completed, you will be provided with an indicative price (Form Price) for your Metal, together with a six-digit Enquiry Number.</p>
                    
                    <p><span className="font-semibold">3.3</span> Form Prices are automatically generated and are determined by reference to the fixed AM Gold Price on the date you complete the Form.</p>
                    
                    <p><span className="font-semibold">3.4</span> These rates are calculated by us in accordance with the London Bullion Market Association. The amount which you eventually receive for your Metal may not be the same as the Form Price, as this is an indicative valuation of your Metal only, and will be calculated by reference to the Prevailing Headline Rate (the 'Prevailing Rate') on the day upon which: We accept an Offer or you accept a Post-Assessment Offer or a Valuation Offer.</p>
                    
                    <p><span className="font-semibold">3.5</span> By completing and submitting a Form to us and by posting your Metal to us, you are making an irrevocable Offer to sell your Metal to us for a price determined by reference to the Prevailing Rate (the 'Contract Price').</p>
                    
                    <p><span className="font-semibold">3.6</span> By choosing to sell to us, you agree to enter into a contract governed by these terms and conditions.</p>
                  </div>
                )}
              </div>

              {/* 4. Posting your Metal */}
              <div className="bg-white rounded-xl border border-emerald-100 overflow-hidden">
                <div 
                  className="flex items-center justify-between p-6 cursor-pointer hover:bg-emerald-50 transition-colors"
                  onClick={() => toggleSection('section4')}
                >
                  <h2 className="text-2xl font-bold text-emerald-900 flex items-center">
                    <Send className="w-6 h-6 text-amber-500 mr-2" />
                    4. Posting your Metal
                  </h2>
                  <div className="text-amber-500">
                    {openSections.section4 ? <ChevronUp className="w-6 h-6" /> : <ChevronDown className="w-6 h-6" />}
                  </div>
                </div>
                
                {openSections.section4 && (
                  <div className="p-6 border-t border-emerald-100 space-y-3">
                    <p><span className="font-semibold">4.1 Methods for Sending Your Metal</span> We provide several options for sending your metal to us:</p>
                    <ul className="space-y-2 ml-8 list-disc">
                      <li>Visit us in person at our London counter.</li>
                      <li>Send your items via the postal system using a pre-paid pack</li>
                      <li>Send your items fully insured at your own expense.</li>
                    </ul>
                    
                    <p><span className="font-semibold">4.2 Gold Bag Service</span> Our Gold Bag service provides you with a secure bag to send your items and you can select the appropriate level of insurance for your items on our gold pack page.</p>
                    
                    <p>If you choose not to use our pre-paid bags, we strongly recommend using Royal Mail Special Delivery for its tracking capabilities and insurance coverage, ensuring your items are securely and safely delivered</p>
                    
                    <p><span className="font-semibold">4.3</span> When using our pre-paid services we will make the postage cost deductions from your job at pay-out.</p>
                    
                    <p><span className="font-semibold">4.4</span> We reserve the right to reject the receipt of any parcel which looks as if it has been tampered with or damaged in transit.</p>
                    
                    <p className="font-semibold">Sending your items with Royal Mail Special Delivery</p>
                    <p>Securely parcel your items and send them to us from your local Post Office or with the Royal Mail's Special Delivery home click-and-drop service.</p>
                    <p>It is your responsibility when posting your Metal to ensure that your parcel is:</p>
                    <ul className="space-y-2 ml-8 list-disc">
                      <li>Securely packaged;</li>
                      <li>Your parcel contains your Job Reference Number;</li>
                      <li>Your parcel is correctly addressed to: BRM, 1st Floor, Suite 8A, 34-35 Hatton Garden, London EC1N 8DX;</li>
                      <li>You have paid the correct amount of postage if not using a pre-paid bag.</li>
                    </ul>
                    
                    <p><span className="font-semibold">4.5</span> If sending your Metal by post with Royal Mail or another courier and are not using one of our gold packs, you will be responsible for insuring your parcel with your selected delivery service whilst it is in transit. Please visit our Insurance section for full information.</p>
                    
                    <p><span className="font-semibold">4.6</span> When using Royal Mail, we recommend their 'Special Delivery', which includes a £500 minimum - £2,500 maximum level of insurance cover.</p>
                    
                    <p><span className="font-semibold">4.7</span> If your Metal is worth more than £2,500, it may be advisable to send items to us in separate Special Delivery packages in order to obtain more comprehensive cover. Your Enquiry Number must be included in all of your Parcels to avoid delay in processing your Metal.</p>
                  </div>
                )}
              </div>

              {/* 5. Metal Processing */}
              <div className="bg-white rounded-xl border border-emerald-100 overflow-hidden">
                <div 
                  className="flex items-center justify-between p-6 cursor-pointer hover:bg-emerald-50 transition-colors"
                  onClick={() => toggleSection('section5')}
                >
                  <h2 className="text-2xl font-bold text-emerald-900 flex items-center">
                    <Gem className="w-6 h-6 text-amber-500 mr-2" />
                    5. Metal Processing
                  </h2>
                  <div className="text-amber-500">
                    {openSections.section5 ? <ChevronUp className="w-6 h-6" /> : <ChevronDown className="w-6 h-6" />}
                  </div>
                </div>
                
                {openSections.section5 && (
                  <div className="p-6 border-t border-emerald-100 space-y-3">
                    <p><span className="font-semibold">5.1</span> When you sell Metal to us through our website, your Metal sale will process as follows:</p>
                    <ul className="space-y-2 ml-8 list-decimal">
                      <li>On the first working day (excluding Bank Holidays) that we receive your Metal you will be sent a notification email</li>
                      <li>On the day we receive your Metal, we will complete an assessment of its Characteristics</li>
                      <li>In order to accurately assess the Characteristics of your Metal, you agree to allow us to carry out both destructive and non-destructive testing. This may include (but shall not be limited to) filing, acid testing and dismantling, removal of stones, workings and other non-precious Metal items.</li>
                      <li>This process may result in Metal being permanently scratched, disfigured, stained or broken.</li>
                      <li>We shall not be responsible for returning Metal to the condition it was in when we first received it, nor shall we be responsible for any losses which you may incur as a result of any testing procedures.</li>
                      <li>We reserve the right to refurbish, alter, resell or dispose of all items purchased at our discretion.</li>
                    </ul>
                    
                    <p><span className="font-semibold">5.2</span> Once your Metal has been assessed and we agree with the Metal's Characteristics submitted on our Sell Gold Form, we will accept your Offer.</p>
                    
                    <p><span className="font-semibold">5.3</span> We work to a 2g weight tolerance. When we professionally test your Metal and the weight is correct with a 2g difference and we agree with your assessment (carat of your Metal) we will accept your Offer and pay you based on the weight of the Metal actually received.</p>
                    
                    <p><span className="font-semibold">5.4</span> When the above applies, and you have used our guaranteed pricing offer, your metal will be processed on the gold price on the day you submitted your metal sale provided we received your metal within 7 days.</p>
                    
                    <p><span className="font-semibold">5.5</span> If your weights and carats differ to your original submission and you have used our guaranteed pricing offer we will evaluate your weights and carats and based on your guaranteed prices in our original offer</p>
                    
                    <p><span className="font-semibold">5.6</span> Where we do not agree with your assessment of your Metal's Characteristics, we will not accept your Offer and your Metal sale will process as follows:</p>
                    <ul className="space-y-2 ml-8 list-decimal">
                      <li>We will provide you with an Offer via email or phone to purchase your Metal based upon the weights and carats as tested by our gold experts.</li>
                    </ul>
                    <p>You can then either accept our Offer or reject our Offer and we will return your Metal free of charge by Royal Mail Special Delivery.</p>
                    
                    <p><span className="font-semibold">5.7</span> Our Price Guarantee is applicable only to the sale of precious metals, including scrap metal, bullion, bars, and coins, with a combined value of £5,000 or less, dispatched to us via out online postal service. Please be aware that this guarantee does not extend to customers conducting metal transactions in-person at our London store. Each customer is restricted to one ongoing transaction at any given time. This condition necessitates that we have received, processed, and finalised payment for your current metal sale before you can secure a price guarantee for another transaction. It is important to note that gold prices are subject to fluctuations in the global market, thus UK bank holidays and weekends are taken into account when determining the duration of your price guarantee</p>
                    
                    <p><span className="font-semibold">5.8</span> In case of a market downturn exceeding £5.00 GBP per ounce in the gold price on an application where you have been granted a Price Guarantee, we reserve the right to offer you a revised price for your metal based on the AM or Live market trading price of gold. This will apply if the decline in the Guaranteed Price exceeds £5.00 GBP per ounce compared to the Morning's LBMA Am Gold Fix (GBP) at the time of processing your items at our counter or upon receipt by us via post. Our Price Guarantee on your items will automatically become void if the decline in the gold market exceeds £14.99 GBP per ounce on the day we physically receive your items at our premises. If such a scenario arises, we will promptly reach out to you, providing the option to have your items returned to you free of charge or re-valued based on the live gold price</p>
                    
                    <p><span className="font-semibold">5.9</span> As metal processing is a manual procedure requiring human input, occasional errors may occur. If we discover a typographical or input error in recording the characteristics of your metal, we reserve the right to correct the mistake.</p>
                    
                    <p>In the event of an overpayment due to an error, you agree to return the overpaid amount promptly upon notification. We will notify you within 7 days of identifying the overpayment. If necessary, we reserve the right to engage an independent third-party valuer to verify the corrected valuation. Failure to return the overpayment within 14 days of notification shall constitute a material breach of contract. In such an event, we reserve the right to take all necessary legal action to recover the outstanding amount, including but not limited to debt recovery proceedings, interest on the unpaid amount, and any associated legal or administrative costs incurred in the recovery process</p>
                    
                    <p className="font-semibold text-emerald-800">Silver Parcel Processing Policy</p>
                    
                    <p><span className="font-semibold">5.9.1</span> Processing Timeframes Due to increased volumes, parcels containing silver may not be subject to same-day processing. BRM Metals reserves the right to process such parcels within a period of up to fourteen (14) calendar days from the date of receipt.</p>
                    
                    <p><span className="font-semibold">5.9.2</span> Enquiries Related to Silver All enquiries concerning silver items will be addressed by BRM Metals in a timely and reasonable manner, subject to operational capacity and volume constraints.</p>
                    
                    <p><span className="font-semibold">5.9.3</span> Trade and High-Volume Parcels Please note that trade parcels containing silver may be subject to additional delays. Parcels containing excessive quantities of silver may also require extended processing times beyond standard timeframes.</p>
                    
                    <p><span className="font-semibold">5.9.4</span> Notification of Delays In the event of any delays impacting the processing of parcels containing silver, customers will be notified promptly and kept informed of the estimated processing timeline.</p>
                  </div>
                )}
              </div>

              {/* 6. Valuations */}
              <div className="bg-white rounded-xl border border-emerald-100 overflow-hidden">
                <div 
                  className="flex items-center justify-between p-6 cursor-pointer hover:bg-emerald-50 transition-colors"
                  onClick={() => toggleSection('section6')}
                >
                  <h2 className="text-2xl font-bold text-emerald-900 flex items-center">
                    <DollarSign className="w-6 h-6 text-amber-500 mr-2" />
                    6. Valuations
                  </h2>
                  <div className="text-amber-500">
                    {openSections.section6 ? <ChevronUp className="w-6 h-6" /> : <ChevronDown className="w-6 h-6" />}
                  </div>
                </div>
                
                {openSections.section6 && (
                  <div className="p-6 border-t border-emerald-100 space-y-3">
                    <p><span className="font-semibold">6.1</span> We comply with all the Requirements of the Data Protection Act (2018) and if you have elected to receive a gold pack or quote we will contact you on the details that you have provided.</p>
                    
                    <p><span className="font-semibold">6.2</span> If your Metal Characteristics (carats) and weights have been different to what you believed you had (by more than a 2g weight difference) then we will require your authority to proceed and buy your Metal. We will contact you by email or telephone and we will need your authority to process and pay you out for your items. Once we have received confirmation that you would like to proceed with our Offer, we will make payment on the day that your Offer has been authorised to a UK Bank Account specified in your Form.</p>
                    
                    <p><span className="font-semibold">6.3</span> Payment requests by cheque will be sent by First Class post.</p>
                    
                    <p><span className="font-semibold">6.4</span> Rejecting our Offer process is as follows:</p>
                    <ul className="space-y-2 ml-8 list-decimal">
                      <li>You must confirm this by telephone or e-mail within seven working days of being contacted by us or subject to a reasonability test.</li>
                      <li>We will make every reasonable attempt to contact you on the details you provide. However, if you fail to notify us within seven working days, you may be deemed to have rejected the Post-Assessment Offer.</li>
                      <li>Rejected Offers will be to you via The Royal Mail's Special Delivery service free of charge. (Please allow 3 working days for rejected parcels to be processed for dispatch).</li>
                    </ul>
                  </div>
                )}
              </div>

              {/* 7. Risk and Title */}
              <div className="bg-white rounded-xl border border-emerald-100 overflow-hidden">
                <div 
                  className="flex items-center justify-between p-6 cursor-pointer hover:bg-emerald-50 transition-colors"
                  onClick={() => toggleSection('section7')}
                >
                  <h2 className="text-2xl font-bold text-emerald-900 flex items-center">
                    <Shield className="w-6 h-6 text-amber-500 mr-2" />
                    7. Risk and Title
                  </h2>
                  <div className="text-amber-500">
                    {openSections.section7 ? <ChevronUp className="w-6 h-6" /> : <ChevronDown className="w-6 h-6" />}
                  </div>
                </div>
                
                {openSections.section7 && (
                  <div className="p-6 border-t border-emerald-100 space-y-3">
                    <p className="font-semibold text-emerald-800">You will remain the owner of your Metal at all times until we accept your relevant Offer or you accept our Post-Assessment Offer. If we return your Metal to you, you will remain the owner of the Metal at all times.</p>
                    
                    <p><span className="font-semibold">7.1</span> We are only responsible for loss or damage to your Metal caused by our negligence or breach of contract from the time that we accept delivery of the Metal.</p>
                    
                    <p><span className="font-semibold">7.2</span> In such circumstances, we are responsible for losses which you suffer only to the extent that they are a foreseeable consequence, limited to a maximum aggregate liability of the lower of: the Headline Rate at the date of the occurrence.</p>
                    
                    <p><span className="font-semibold">7.3</span> Our services are for domestic and private use only.</p>
                    
                    <p><span className="font-semibold">7.4</span> We accept no liability for any loss of profit, business or business interruptions.</p>
                    
                    <p><span className="font-semibold">7.5</span> You and any relevant third parties are bound by the limitation outlined. Should your insurance carrier issue a subrogation claim in any circumstance where you, the individual, could have brought such claim against us, we accept no liability and you waive your right to any such claim, through your insurance carrier's behalf or individually.</p>
                    
                    <p><span className="font-semibold">7.6</span> We shall have no liability or responsibility for any delay or failure to perform any of our obligations under these Terms and Conditions caused as a result of acts or events which are beyond our reasonable control ('Force Majeure Events').</p>
                    
                    <p className="font-semibold">Ownership rights</p>
                    
                    <p><span className="font-semibold">7.7</span> If we return your Metal to you, we will no longer be responsible for any loss or damage to your Metal from the point at which the Royal Mail (or other relevant carrier) takes physical possession of your return parcel. Any claims would need to be made with Royal Mail.</p>
                  </div>
                )}
              </div>

              {/* 8. Insurance – Lost or Stolen Parcels */}
              <div className="bg-white rounded-xl border border-emerald-100 overflow-hidden">
                <div 
                  className="flex items-center justify-between p-6 cursor-pointer hover:bg-emerald-50 transition-colors"
                  onClick={() => toggleSection('section8')}
                >
                  <h2 className="text-2xl font-bold text-emerald-900 flex items-center">
                    <Package className="w-6 h-6 text-amber-500 mr-2" />
                    8. Insurance – Lost or Stolen Parcels
                  </h2>
                  <div className="text-amber-500">
                    {openSections.section8 ? <ChevronUp className="w-6 h-6" /> : <ChevronDown className="w-6 h-6" />}
                  </div>
                </div>
                
                {openSections.section8 && (
                  <div className="p-6 border-t border-emerald-100 space-y-3">
                    <p><span className="font-semibold">8.1</span> We reserve the right to reject receipt of any parcel that appears to have been opened, damaged, or tampered with during transit to us.</p>
                    
                    <p><span className="font-semibold">8.2</span> It is your responsibility to obtain proof of posting and to retain all tracking information when sending your Metal to us, whether using via Royal Mail or sending a parcel at your own expense. Failure to retain this information may prevent you from being able to submit a claim for a lost or damaged parcel with Royal Mail.</p>
                    
                    <p><span className="font-semibold">8.3</span> Any claim for a lost or damaged parcel must be brought directly with Royal Mail. However, you must notify us in writing within 28 calendar days from the date of posting so that we can meet any deadlines set by third-party couriers for providing supporting evidence. Claims made after this date will not be considered under any circumstances, and no legal liability will be assumed by us.</p>
                    
                    <p><span className="font-semibold">8.4</span> Royal Mail's investigation and assessment of any lost or damaged parcel is final. If Royal Mail determine that a claim is invalid, their decision is taken as absolute and binding. As we are bound by Royal Mail's terms and conditions, we reserve the right not to pursue or support a claim for any incoming parcel sent by a customer where Royal Mail have concluded that the claim does not meet their criteria.</p>
                    
                    <p><span className="font-semibold">8.5</span> In the event of a lost or damaged parcel, only the scrap Metal value will be used when calculating any value to support your claim with Royal Mail. No value will be attributed to gemstones, rarity, resale value or any enhanced or sentimental valuation. Royal Mail may also require evidence of the contents and their value, including but not limited to photographs, written valuations, weights and purchase receipts.</p>
                    
                    <p><span className="font-semibold">8.6</span> We do not accept responsibility for:</p>
                    <ul className="space-y-2 ml-8 list-decimal">
                      <li>loss or damage to parcels occurring in transit to us; or</li>
                      <li>goods lost or stolen during transit to us when you use any delivery service. Any such claim must be brought against Royal Mail and not BRM Metals Ltd.</li>
                    </ul>
                    
                    <p><span className="font-semibold">8.7</span> We shall not be liable for any indirect or consequential loss, including but not limited to loss of profits, loss of business, or loss of opportunity.</p>
                    
                    <p><span className="font-semibold">8.8</span> Our liability for any loss of goods during transit is limited strictly to the amount recovered from our insurer under the applicable insurance policy. Any recovered amount will be transferred to you.</p>
                    
                    <p><span className="font-semibold">8.9</span> We are bound by the final decision of our underwriters. Their decision is final, and no further claim may be brought against BRM Metals Ltd for loss or damage in transit.</p>
                  </div>
                )}
              </div>

              {/* 9. What We Buy */}
              <div className="bg-white rounded-xl border border-emerald-100 overflow-hidden">
                <div 
                  className="flex items-center justify-between p-6 cursor-pointer hover:bg-emerald-50 transition-colors"
                  onClick={() => toggleSection('section9')}
                >
                  <h2 className="text-2xl font-bold text-emerald-900 flex items-center">
                    <Gem className="w-6 h-6 text-amber-500 mr-2" />
                    9. What We Buy
                  </h2>
                  <div className="text-amber-500">
                    {openSections.section9 ? <ChevronUp className="w-6 h-6" /> : <ChevronDown className="w-6 h-6" />}
                  </div>
                </div>
                
                {openSections.section9 && (
                  <div className="p-6 border-t border-emerald-100 space-y-3">
                    <p><span className="font-semibold">9.1</span> We only buy gold, silver, platinum and palladium.</p>
                    
                    <p><span className="font-semibold">9.2</span> Any Offer made by you or Post-Assessment Offer made by us will be in respect of all items which you have sent to us.</p>
                    
                    <p><span className="font-semibold">9.3</span> Non-Metal items sent to us will not be returned (unless you otherwise confirm to us in writing, in which case, you shall be liable for the associated postage and packaging costs).</p>
                    
                    <p><span className="font-semibold">9.4</span> Non-gold is only kept for 30 days after your Metal has been submitted to us.</p>
                    
                    <p><span className="font-semibold">9.5</span> "RETURN NON-GOLD ITEMS" does not refer to stones. All stones that are left in your Metal are non-returnable and are either crushed or melted.</p>
                    
                    <p><span className="font-semibold">9.6</span> Under no circumstances do these stones get returned. We shall have no liability in respect of non-precious Metal items.</p>
                  </div>
                )}
              </div>

              {/* 10. General */}
              <div className="bg-white rounded-xl border border-emerald-100 overflow-hidden">
                <div 
                  className="flex items-center justify-between p-6 cursor-pointer hover:bg-emerald-50 transition-colors"
                  onClick={() => toggleSection('section10')}
                >
                  <h2 className="text-2xl font-bold text-emerald-900 flex items-center">
                    <FileText className="w-6 h-6 text-amber-500 mr-2" />
                    10. General
                  </h2>
                  <div className="text-amber-500">
                    {openSections.section10 ? <ChevronUp className="w-6 h-6" /> : <ChevronDown className="w-6 h-6" />}
                  </div>
                </div>
                
                {openSections.section10 && (
                  <div className="p-6 border-t border-emerald-100 space-y-3">
                    <p><span className="font-semibold">10.1</span> Any queries, comments or complaints regarding these Terms and Conditions or our Services should be addressed to <a href="mailto:admin@brmmetals.co.uk" className="text-amber-600 hover:underline">admin@brmmetals.co.uk</a></p>
                    
                    <p className="font-semibold">Intellectual property</p>
                    <p><span className="font-semibold">10.2</span> Nothing in these Terms and Conditions grants you a licence to use any of our trademarks or other intellectual property for any purpose whatsoever.</p>
                    
                    <p className="font-semibold">How we will use your personal information</p>
                    <p><span className="font-semibold">10.3</span> We will use your personal information for the sole purpose of providing you with our Services and to complete payment due to you in respect of such Services. We will not give your personal data to any third party and shall maintain its confidentiality.</p>
                    
                    <p className="font-semibold">Indemnification</p>
                    <p><span className="font-semibold">10.4</span> You agree to indemnify us against all liabilities, claims, losses, costs and fees which we incur as a result of any breach by you of these Terms and Conditions (including, but not limited to, claims brought by third parties).</p>
                    
                    <p className="font-semibold">Other important Terms and Conditions</p>
                    <p><span className="font-semibold">10.5</span> We may transfer our rights and obligations under these Terms and Conditions to another organisation. We shall notify you in writing if this happens, any such transfer will not affect your rights or our obligations under these Terms and Conditions. Subject to paragraph 12, this contract is between you and us. No other person shall have any rights to enforce any of its Terms.</p>
                    
                    <p><span className="font-semibold">10.6</span> Each of the paragraphs of these Terms and Conditions operates separately. If any court or relevant authority decides that any of them are unlawful, the remaining paragraphs shall remain in full force and effect.</p>
                    
                    <p><span className="font-semibold">10.7</span> These Terms and Conditions are governed by English and Scottish Law and the parties to them hereby submit to the exclusive jurisdiction of the courts of England and Wales in respect of any dispute or claim that arises out of or in connection with them. No failure or delay by us in exercising any right, power, privilege or remedy available to us under these Terms and Conditions or in law shall constitute a waiver of that right, power, privilege or remedy.</p>
                  </div>
                )}
              </div>

              {/* 11. Discounts and Offers */}
              <div className="bg-white rounded-xl border border-emerald-100 overflow-hidden">
                <div 
                  className="flex items-center justify-between p-6 cursor-pointer hover:bg-emerald-50 transition-colors"
                  onClick={() => toggleSection('section11')}
                >
                  <h2 className="text-2xl font-bold text-emerald-900 flex items-center">
                    <CreditCard className="w-6 h-6 text-amber-500 mr-2" />
                    11. Discounts and Offers
                  </h2>
                  <div className="text-amber-500">
                    {openSections.section11 ? <ChevronUp className="w-6 h-6" /> : <ChevronDown className="w-6 h-6" />}
                  </div>
                </div>
                
                {openSections.section11 && (
                  <div className="p-6 border-t border-emerald-100 space-y-4">
                    <p><span className="font-semibold">11.1</span> Details of the promotional discount will be clearly listed along with the specific Terms and Conditions link. Our standard Terms and Conditions apply in respect to the sale and purchase with a promotional voucher. Promotional vouchers must be used at the point of sale/purchase, they are non-transferrable, and cannot be exchanged for cash, nor are we liable for the loss/damage or theft of promotional vouchers. Promotions are automatically applied to your account. If a promotion is item specific then this can only be redeemed against that item. To the extent of an inconsistency between promotional vouchers the following order of precedence will apply: Terms and Conditions, Promotional Terms and Conditions, Website Terms of use, Privacy Policy.</p>
                    
                    <p><span className="font-semibold">11.2 Bonus payment offer Terms and Conditions:</span></p>
                    <ul className="space-y-2 ml-8 list-disc">
                      <li>You must sell us precious metals to the value of £250 - £499 in order to receive a bonus payment of £5</li>
                      <li>You must sell us precious metals to the value of £500 plus in order to receive a bonus payment of £10</li>
                      <li>This offer is only available to select customers, the offer is non-transferable. Offer available for customers who have previously sold to BRM Metals.</li>
                      <li>In order for the offer to be valid the total value of the sale must be sold in a single transaction.</li>
                      <li>This offer can only be used once and the sale must be made on your account</li>
                      <li>Any gold sales made on new accounts will not have the bonus payment applied. You must use your existing account for the offer to be valid.</li>
                      <li>Any bonus payment will be added to your transaction total and you will receive the payment for your metal plus any applicable bonus in a single payment.</li>
                      <li>This offer is valid until 22nd December, BRM Metals must receive your metal sale by this date for the offer to be valid. Any metal received after this date will not have any valid bonus payment applied.</li>
                      <li>Precious metals include Gold, Silver, Platinum and Palladium.</li>
                      <li>We can only apply this offer to successful and agreed sales. Any sales not accepted will not have a bonus applied</li>
                    </ul>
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
                  <strong>Email:</strong> <a href="mailto:admin@brmmetals.co.uk" className="text-amber-600 hover:underline">admin@brmmetals.co.uk</a><br />
                  <strong>Address:</strong> 1st Floor, Suite 8A, 34-35 Hatton Garden, London EC1N 8DX
                </p>
              </div>

              <div className="text-center pt-8 border-t border-emerald-200">
                <p className="text-emerald-700 mb-6">
                  <strong>Last Updated:</strong> January 2024
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Button variant="premium" className="bg-amber-500 hover:bg-amber-600 text-white" asChild>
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