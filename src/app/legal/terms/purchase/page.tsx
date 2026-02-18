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
              Set out below are the standard terms and conditions of BRM Metals Limited  which apply in respect of the gold, silver, platinum and palladium purchasing services (the 'Services') offered via BRMML's website, www.brmmetals.co.uk (the 'Website'). References to 'BRM Metals', 'we', 'us' and 'our' are to BRMML.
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
            {/* 1) About Us */}
            <div className="bg-gradient-to-r from-emerald-50 to-white rounded-2xl mb-8 border border-emerald-100 overflow-hidden">
              <div 
                className="flex items-center justify-between p-8 cursor-pointer hover:bg-emerald-100/50 transition-colors"
                onClick={() => toggleSection('section1')}
              >
                <div className="flex items-center">
                  <Scale className="w-8 h-8 text-amber-500 mr-3" />
                  <h2 className="text-2xl font-bold text-emerald-900 m-0">1) About Us</h2>
                </div>
                <div className="text-amber-500">
                  {openSections.section1 ? <ChevronUp className="w-6 h-6" /> : <ChevronDown className="w-6 h-6" />}
                </div>
              </div>
              
              {openSections.section1 && (
                <div className="px-8 pb-8">
                  <p className="text-emerald-800 leading-relaxed mb-4">
                    We are a private limited company registered in England and Wales with number 15006340 whose registered office is at 1st Floor, Suite 8A, 34-35 Hatton Garden, London EC1N 8DX. Our VAT number is 448421587.
                  </p>
                  <p className="text-emerald-800 leading-relaxed">
                    This website www.brmmetals.co.uk is owned and operated by;<br />
                    BRM Metals LTD<br />
                    Email: <a href="mailto:admin@brmmetals.co.uk" className="text-amber-600 hover:underline">admin@brmmetals.co.uk</a>
                  </p>
                </div>
              )}
            </div>

            <div className="space-y-8">
              {/* 2) Making a contract with us */}
              <div className="bg-white rounded-xl border border-emerald-100 overflow-hidden">
                <div 
                  className="flex items-center justify-between p-6 cursor-pointer hover:bg-emerald-50 transition-colors"
                  onClick={() => toggleSection('section2')}
                >
                  <h2 className="text-2xl font-bold text-emerald-900 flex items-center">
                    <FileText className="w-6 h-6 text-amber-500 mr-2" />
                    2) Making a contract with us
                  </h2>
                  <div className="text-amber-500">
                    {openSections.section2 ? <ChevronUp className="w-6 h-6" /> : <ChevronDown className="w-6 h-6" />}
                  </div>
                </div>
                
                {openSections.section2 && (
                  <div className="p-6 border-t border-emerald-100 space-y-4">
                    <p><span className="font-semibold">2.1</span> When you place an order with us, you are making an offer to buy goods, a contract is only formed once if your order is accepted by us, the seller. Please note, taking payment does not indicate acceptance. If ultimately your order is rejected for any reason, a refund will be made in full immediately.</p>
                    
                    <p><span className="font-semibold">2.2</span> Once your order has been accepted you will receive a dispatch notification email.</p>
                    
                    <p><span className="font-semibold">2.3</span> In the unlikely event that the goods are no longer available, or that we have made a mis-pricing mistake, we will advise you of this. We reserve the right to cancel your order in these circumstances and terminate your contract with us. Please note: We are under no obligation to provide our product to you at the in-correct price, even if you have received payment confirmation for your order, if the pricing error is apparent and could have been recognised easily as a mis-pricing. Should we need to terminating your contact and cancel your order, we will assess to see whether any default or problem can be resolved by contacting you to try and remedy the breach, in the case of in-correct pricing, this would be to give you the opportunity to buy the item at the correct price. However, when we consider that in our opinion the breech of contact cannot be remedied or it is a result of uncontrollable factors outside our control, information provided to our site by 3rd party suppliers which are inaccurate with regards to precious metals spot pricing we reserve the right to terminate the contract, transaction or service. Termination of our contract will be provided as a written notice.</p>
                    
                    <p><span className="font-semibold">2.4</span> Images of products on this website are for illustrative purposes only.</p>
                    
                    <p><span className="font-semibold">2.5</span> Whilst we try to be as accurate as possible, all information provided is approximate and is provided in good faith.</p>
                    
                    <p><span className="font-semibold">2.6</span> We are entitled to refuse any order made by you for any reason.</p>
                    
                    <p><span className="font-semibold">2.7</span> Price Match Promise is only available on certain products and is at the discretion of BRM Metals Ltd. We reserve the right to withdraw this at any time. To benefit from our Price Promise you must contact us before placing your order, and we will only consider Price Matching if the following conditions are met:</p>
                    <ul className="space-y-2 ml-8 list-disc">
                      <li>we will price match only against a VAT registered UK retailer where the price of the items in comparison is in GBP. Price match excludes all retailers who are Auction sites/ Market places</li>
                      <li>the cost to deliver the item will be considered as part of our price match promise, and our promise excludes vouchers, discount codes, and other promotional material which may have reduced the price item we are being compared to.</li>
                      <li>the product must be identical in condition, date and specification and must be an in-stock item.</li>
                    </ul>
                    
                    <p><span className="font-semibold">2.8</span> This contract is covered by English law.</p>
                    
                    <p><span className="font-semibold">2.9</span> By placing an order with us, you agree to and accept these terms, as well as our privacy policy and the terms of website use.</p>
                  </div>
                )}
              </div>

              {/* 3) How to place an order */}
              <div className="bg-white rounded-xl border border-emerald-100 overflow-hidden">
                <div 
                  className="flex items-center justify-between p-6 cursor-pointer hover:bg-emerald-50 transition-colors"
                  onClick={() => toggleSection('section3')}
                >
                  <h2 className="text-2xl font-bold text-emerald-900 flex items-center">
                    <Package className="w-6 h-6 text-amber-500 mr-2" />
                    3) How to place an order
                  </h2>
                  <div className="text-amber-500">
                    {openSections.section3 ? <ChevronUp className="w-6 h-6" /> : <ChevronDown className="w-6 h-6" />}
                  </div>
                </div>
                
                {openSections.section3 && (
                  <div className="p-6 border-t border-emerald-100 space-y-3">
                    <p><span className="font-semibold">3.1</span> You can use our website to place an order by selecting the product you wish to buy and adding it to your basket. Items you do not require can be removed from your basket at any time.</p>
                    <p><span className="font-semibold">3.2</span> Carriage charges will be shown prior to you placing your order.</p>
                    <p><span className="font-semibold">3.3</span> You will be required to pay for the goods in full at the time of ordering.</p>
                    <p><span className="font-semibold">3.4</span> We use secure payment facilities for online purchases.</p>
                    <p><span className="font-semibold">3.5</span> Promotional prices only apply during the period stated.</p>
                    <p><span className="font-semibold">3.6</span> All prices quoted on our website are in UK pounds.</p>
                    <p><span className="font-semibold">3.7</span> Once your order has been confirmed, changes may not be possible or may incur additional charges or delays.</p>
                    <p><span className="font-semibold">3.8</span> Once your order has been dispatched we will send you an email confirming same.</p>
                  </div>
                )}
              </div>

              {/* 4) Identification (KYC & AML Requirements) */}
              <div className="bg-white rounded-xl border border-emerald-100 overflow-hidden">
                <div 
                  className="flex items-center justify-between p-6 cursor-pointer hover:bg-emerald-50 transition-colors"
                  onClick={() => toggleSection('section4')}
                >
                  <h2 className="text-2xl font-bold text-emerald-900 flex items-center">
                    <Shield className="w-6 h-6 text-amber-500 mr-2" />
                    4) Identification (KYC & AML Requirements)
                  </h2>
                  <div className="text-amber-500">
                    {openSections.section4 ? <ChevronUp className="w-6 h-6" /> : <ChevronDown className="w-6 h-6" />}
                  </div>
                </div>
                
                {openSections.section4 && (
                  <div className="p-6 border-t border-emerald-100 space-y-3">
                    <p><span className="font-semibold">4.1</span> In accordance with our Know Your Customer (KYC) and Anti-Money Laundering (AML) obligations, BRM Metals Ltd may request valid identification (ID) and/or proof of address from any customer prior to processing or completing an order.</p>
                    <p><span className="font-semibold">4.2</span> Our system will automatically request the required documentation when deemed necessary. You are required to provide the requested ID within three (3) days of receiving this request.</p>
                    <p><span className="font-semibold">4.3</span> Failure to provide satisfactory identification within this timeframe will result in your order being deemed unsuccessful, regardless of whether payment has been made.</p>
                    <p><span className="font-semibold">4.4</span> In such cases, BRM Metals Ltd reserves the right to cancel the order and refund any payment received, less any applicable administrative or banking charges.</p>
                    <p><span className="font-semibold">4.5</span> As BRM Metals operates on a live precious metals market, prices fluctuate in real time. We are therefore unable to reserve or guarantee the price of your items if the required identification documents are not received within the stated timeframe.</p>
                    <p><span className="font-semibold">4.6</span> We reserve the right to request additional documentation or verification at any time if we consider it necessary to comply with our legal or regulatory obligations. Failure to cooperate with such requests may result in the suspension or termination of your account and/or cancellation of outstanding orders.</p>
                  </div>
                )}
              </div>

              {/* 5) Delivery & Carriage Charges */}
              <div className="bg-white rounded-xl border border-emerald-100 overflow-hidden">
                <div 
                  className="flex items-center justify-between p-6 cursor-pointer hover:bg-emerald-50 transition-colors"
                  onClick={() => toggleSection('section5')}
                >
                  <h2 className="text-2xl font-bold text-emerald-900 flex items-center">
                    <Truck className="w-6 h-6 text-amber-500 mr-2" />
                    5) Delivery & Carriage Charges
                  </h2>
                  <div className="text-amber-500">
                    {openSections.section5 ? <ChevronUp className="w-6 h-6" /> : <ChevronDown className="w-6 h-6" />}
                  </div>
                </div>
                
                {openSections.section5 && (
                  <div className="p-6 border-t border-emerald-100 space-y-3">
                    <p><span className="font-semibold">5.1</span> Goods will normally be dispatched from our stock within 24 hours and any estimated dispatch date is an estimate, which can change without notice.</p>
                    <p><span className="font-semibold">5.2</span> We reserve the right to hold an order for any further KYC/AML/other fraud check that we deem appropriate, which may result in a delay to the 'agreed' time for the delivery of your goods.</p>
                    <p><span className="font-semibold">5.3</span> We will normally deliver goods within 2-3 working days of dispatch, unless a premium service has been purchased.</p>
                    <p><span className="font-semibold">5.4</span> Your order may arrive in more than one delivery.</p>
                    <p><span className="font-semibold">5.5</span> We can deliver our products anywhere in mainland Great Britain and Northern Ireland. Unfortunately, we do not deliver to the Channel Islands.</p>
                    <p><span className="font-semibold">5.6</span> We will deliver the goods to the premises you specify on your order. When placing an order on card, your delivery address must match your credit/debit card's billing address.</p>
                    <p><span className="font-semibold">5.7</span> It is your responsibility to ensure that you can securely receive the goods and that they cannot be intercepted by others at that address. You must be able to personally accept delivery of your order.</p>
                    <p><span className="font-semibold">5.8</span> We are unable to accept any liability for packages that have been delivered to houses of multiple occupancy, work addresses, PO boxes, mail boxes or where a postal redirection is in place once signed for or confirmed by our couriers as delivered to that address. We will not accept responsibility for loss or damage or if you instruct the delivery company to leave the goods unattended or in a safe space.</p>
                    <p><span className="font-semibold">5.9</span> All parcels are securely packaged and dispatched using insured and tracked delivery services. All deliveries are GPS-tracked, and delivery confirmation data (including GPS coordinates, time stamp, and recipient signature) will be considered conclusive evidence of successful delivery. If your parcel is signed for at your delivery location or confirmed as delivered by the courier to your address, this will be deemed a completed and successful delivery. Upon receipt of your parcel, you are required to inspect it immediately for any signs of damage, tampering, or interference. In the event that a parcel appears to have been tampered with, damaged, or compromised in any way, you must notify BRM Metals Ltd in writing within 7 calendar days of delivery. Failure to notify us within this timeframe will be deemed as your acceptance that the parcel was received in full, intact, and without issue. We will not accept any claims or liability for missing or tampered goods after this 7-day period has elapsed.</p>
                    <p><span className="font-semibold">5.10</span> Sometimes, for reasons beyond our control we may be prevented from delivering your goods as planned. These might include things such as accidents, breakdowns, fire, flood, storm, severe weather, acts of god, war, riot, civil commotion, malicious damage or the default of our suppliers. We will try to put things right as soon as possible however we can't be responsible where this causes a delay or failure in delivering your goods.</p>
                    <p><span className="font-semibold">5.11</span> Royal Mail may still choose to deliver your parcel in a Covid-secure way which may mean that the parcel will be placed at your door, and the postman will take your name rather than an electronic signature. This will constitute a successful delivery and ownership of your goods passes to you, and we will not be held liable after this point.</p>
                  </div>
                )}
              </div>

              {/* 6) Cancellation and returns */}
              <div className="bg-white rounded-xl border border-emerald-100 overflow-hidden">
                <div 
                  className="flex items-center justify-between p-6 cursor-pointer hover:bg-emerald-50 transition-colors"
                  onClick={() => toggleSection('section6')}
                >
                  <h2 className="text-2xl font-bold text-emerald-900 flex items-center">
                    <RefreshCw className="w-6 h-6 text-amber-500 mr-2" />
                    6) Cancellation and returns
                  </h2>
                  <div className="text-amber-500">
                    {openSections.section6 ? <ChevronUp className="w-6 h-6" /> : <ChevronDown className="w-6 h-6" />}
                  </div>
                </div>
                
                {openSections.section6 && (
                  <div className="p-6 border-t border-emerald-100 space-y-4">
                    <p className="font-semibold text-emerald-800">Your Rights to Cancel a Product Contract</p>
                    
                    <p><span className="font-semibold">6.1. Cancellations.</span> Under the Consumer Contracts (Information, Cancellation and Additional Charges) Regulations 2013 and the Consumer Protection (Distance Selling) Regulations 2000, the right to cancel does not apply to our sales. This exemption is due to the nature of the products we supply, the prices of which are subject to fluctuations in the financial markets that are beyond our control. Should you choose to cancel an order after payment has been made—whether due to a price change or for any other reason—we reserve the right to apply a cancellation fee of 2.5% of the total order value. In addition, we reserve the right to recover any losses incurred as a result of fluctuations in the underlying metal price between the time of purchase and the time of cancellation.</p>
                    
                    <p><span className="font-semibold">6.2 Faulty or Damaged Products.</span> If you receive a product that is faulty—such as a coin or bar with a defect in condition—please notify us within 3 working days of receiving your order. You can contact us by telephone during our business hours (Monday to Friday, 9am–4pm) or by email at <a href="mailto:admin@brmmetals.co.uk" className="text-amber-600 hover:underline">admin@brmmetals.co.uk</a></p>
                    
                    <p><span className="font-semibold">6.3 Returns and Shipping Costs.</span> You are responsible for the cost of returning any items to us, unless the product is defective or not as described, in which case we will provide a prepaid postal bag for the return. When returning items, we strongly recommend using Royal Mail Special Delivery to ensure the parcel is fully insured and trackable. Please retain your proof of postage and receipt, as we cannot be held responsible for items lost or damaged in transit.</p>
                    
                    <p><span className="font-semibold">6.4 Refunds.</span> If an item is deemed to be defective, damaged, or not as described, we will refund the full purchase amount, including any reasonable postal charges incurred in returning the item. Refunds will be issued using the original payment method. Please note that no refund will be processed until the returned item has been received and inspected. Once the item arrives at our premises and the issue has been verified, the refund will be issued immediately and no later than 14 days from the date of receipt.</p>
                  </div>
                )}
              </div>

              {/* 7) Faulty Goods / Guarantee */}
              <div className="bg-white rounded-xl border border-emerald-100 overflow-hidden">
                <div 
                  className="flex items-center justify-between p-6 cursor-pointer hover:bg-emerald-50 transition-colors"
                  onClick={() => toggleSection('section7')}
                >
                  <h2 className="text-2xl font-bold text-emerald-900 flex items-center">
                    <AlertTriangle className="w-6 h-6 text-amber-500 mr-2" />
                    7) Faulty Goods / Guarantee
                  </h2>
                  <div className="text-amber-500">
                    {openSections.section7 ? <ChevronUp className="w-6 h-6" /> : <ChevronDown className="w-6 h-6" />}
                  </div>
                </div>
                
                {openSections.section7 && (
                  <div className="p-6 border-t border-emerald-100 space-y-3">
                    <p><span className="font-semibold">7.1</span> If there is a problem with the goods, please notify us by email or in writing providing details of the problem. It's helpful if you can provide us with a digital photograph of the problem as this normally saves you having to return the goods for inspection. We will deal with the matter in accordance with your legal rights. Any issue must be reported within 14 days of receipt of your items. BRM Metals bear no responsibility for items beyond this date.</p>
                    
                    <p><span className="font-semibold">7.2</span> If an exchange is necessary, this will be arranged without unreasonable delay and without charge. Replacement goods will not be dispatched until the original goods have been received and checked by us. The cost of returning goods to us is your responsibility; however on inspection we will refund your reasonable postage costs, providing that the goods are found to be faulty. If the goods are not faulty, we will return them to you, however you will be required to cover our reasonable postage costs.</p>
                    
                    <p><span className="font-semibold">7.3</span> Within this time scale we will replace defective goods free of charge, at our discretion, providing that you have returned to us any faulty goods upon request.</p>
                    
                    <p><span className="font-semibold">7.4</span> All items sent from BRM Metals are checked, sealed and recorded on CCTV before being dispatched to our customers. We use Royal Mail Special Delivery or a 3rd Party courier for safe delivery of our orders. Please ensure that any item that has been tampered with or appears to have been damaged during transit is not signed for and is instead rejected before signing and taking delivery. Once an item has been signed for, we are no longer responsible for the articles contained within. Upon accepting our terms and conditions you are agreeing to this policy. In the rare event that an item is lost in transit, BRM Metals reserves the right to issue a refund for the order rather than provide a replacement. This decision will be made at our discretion, following investigation with the relevant courier and in accordance with our insurance and delivery policies.</p>
                    
                    <p><span className="font-semibold">7.5</span> All items sold are described in their correct condition. Investment products are non-returnable unless faulty. Please take special note that all items described as Bullion Grade show wear consistent with the heritage of the coin, and are the best value coins that you can buy for their weight and purity. BRM Metals will not accept returns due to fair wear on investment gold described as Bullion Condition unless faulty.</p>
                    
                    <p><span className="font-semibold">7.6</span> In the event of a claim relating to items delivered by us, BRM Metals will conduct a full investigation, which may include consultation with third-party sources. If, after thorough investigation, the claim is found to arise from a breach of these Terms and Conditions, BRM Metals Ltd shall not be held liable. To ensure that claims are properly investigated, your full cooperation is required. This includes providing relevant information, responding to phone inquiries, and supplying photographic evidence where requested.</p>
                  </div>
                )}
              </div>

              {/* 8) Disclaimer */}
              <div className="bg-white rounded-xl border border-emerald-100 overflow-hidden">
                <div 
                  className="flex items-center justify-between p-6 cursor-pointer hover:bg-emerald-50 transition-colors"
                  onClick={() => toggleSection('section8')}
                >
                  <h2 className="text-2xl font-bold text-emerald-900 flex items-center">
                    <XCircle className="w-6 h-6 text-amber-500 mr-2" />
                    8) Disclaimer
                  </h2>
                  <div className="text-amber-500">
                    {openSections.section8 ? <ChevronUp className="w-6 h-6" /> : <ChevronDown className="w-6 h-6" />}
                  </div>
                </div>
                
                {openSections.section8 && (
                  <div className="p-6 border-t border-emerald-100 space-y-4">
                    <p><span className="font-semibold">8.1</span> This disclaimer statement applies to: https://www.brmmetals.co.uk. This website is run by BRM Metals Ltd and as a Company we are committed to providing up-to-date information before posting onto our site. However, BRM Metals does not warrant that the information on display on our site is always showing the latest, accurate, complete information or is free from any third-party intellectual property rights or copyright.</p>
                    
                    <p>In no event shall BRM Metals be liable for any damages whatsoever (including, without limitation damages for loss of business profits, information, or any other pecuniary loss) arising by the use or non-use of the information on display on our website, or by the use of inaccurate or incomplete information provided hereon, is hereby excluded unless wilful intent or gross negligence is given.</p>
                    
                    <p>BRM Metals reserves the right to amend and update their website at any time.</p>
                    
                    <p><span className="font-semibold">8.2 External Links:</span> External links from this website must be distinguished from BRM Metals Ltd website. BRM Garden Metals takes no responsibility for the informatician contained on external links which may be embedded on our site for the information, or views expressed. BRM Metals does not adopt such an external website or the information presented as its own and neither assumes any responsibility for the availability of such external website nor for the content and accuracy of the information supplied. With regards to liability over this information contained within external links, provisions under the disclaimer section apply accordingly.</p>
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
                  <strong>Email:</strong> <a href="mailto:admin@brmmetals.co.uk" className="text-amber-600 hover:underline">admin@brmmetals.co.uk</a><br />
                  <strong>Phone:</strong> Monday to Friday, 9am–4pm<br />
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