'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, Shield, Package, CheckCircle, MapPin, Clock } from 'lucide-react';
import MainLayout from '@/components/layout/main-layout';
import { Button } from '@/components/ui/button';
import router from 'next/router';

export default function SellGoldPage() {
  return (
    <MainLayout>
      {/* Hero Section */}
      <section className="relative bg-gradient-to-r from-emerald-900 to-emerald-800 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-6">Sell Gold</h1>
            <h2 className="text-2xl md:text-3xl font-semibold mb-8">
              Sell Gold for Cash to the UK's Top Rated Gold Buyers
            </h2>
            <p className="text-lg md:text-xl max-w-3xl mx-auto mb-8">
              Sell gold online or in person in our London shop. Simply enter the weights and carats of your items into our sell gold form to get a Guaranteed Gold Price. We buy any item that contains gold. This includes unwanted gold jewellery (like necklaces and bracelets) as well as gold coins and bars, silver, platinum and palladium.
            </p>
            <div className="bg-amber-500 text-emerald-900 font-bold py-2 px-6 rounded-full inline-block mb-8">
              PRICES GUARANTEED FOR 7 DAYS
            </div>
          </div>
        </div>
      </section>

      {/* Price Highlights Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h3 className="text-2xl font-bold text-emerald-900 mb-4">
              We show the real price we pay for your gold — no hidden fees, no misleading headlines, no volume pricing!
            </h3>
            <p className="text-lg text-emerald-700">
              A trustworthy service with unbeatable prices.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
            {/* Jewellery Prices */}
            <div className="bg-emerald-50 rounded-xl p-6">
              <h4 className="text-xl font-bold text-emerald-900 mb-6 text-center">Gold Jewellery</h4>
              <div className="space-y-3">
                {[
                  { carat: '9ct', price: '£36.36/G' },
                  { carat: '14ct', price: '£56.72/G' },
                  { carat: '18ct', price: '£72.72/G' },
                  { carat: '22ct', price: '£88.81/G' },
                  { carat: '24ct', price: '£96.96/G' },
                ].map((item) => (
                  <div key={item.carat} className="flex justify-between items-center py-2 border-b border-emerald-200">
                    <span className="font-medium text-emerald-900">Gold {item.carat}</span>
                    <span className="font-bold text-amber-600">{item.price}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Coin Prices */}
            <div className="bg-emerald-50 rounded-xl p-6">
              <h4 className="text-xl font-bold text-emerald-900 mb-6 text-center">Gold Coins</h4>
              <div className="space-y-3">
                {[
                  { name: 'Sovereign', price: '£818.43' },
                  { name: 'Krugerrand', price: '£3443.98' },
                  { name: 'Britannia', price: '£3482.11' },
                ].map((item) => (
                  <div key={item.name} className="flex justify-between items-center py-2 border-b border-emerald-200">
                    <span className="font-medium text-emerald-900">{item.name}</span>
                    <span className="font-bold text-amber-600">{item.price}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Notice Box */}
            <div className="bg-amber-50 border-l-4 border-amber-500 p-6 rounded-r-lg">
              <div className="flex items-start mb-4">
                <Shield className="w-8 h-8 text-amber-600 mr-3 flex-shrink-0" />
                <div>
                  <h4 className="text-xl font-bold text-emerald-900 mb-2">
                    WE ARE ONE OF THE ONLY COMPANIES WHO CAN GUARANTEE YOUR PRICES!
                  </h4>
                  <p className="text-emerald-700">
                    Customer Notice: We proudly display our actual payout prices. Whether you're selling a single item or a large quantity, you'll always get our best price — guaranteed.
                  </p>
                </div>
              </div>
              <p className="text-emerald-700 italic">
                When comparing gold buyers: the spot price is simply the global market rate for raw gold — What matters is the real, guaranteed price paid to you!
              </p>
            </div>
          </div>

          {/* CTA Section */}
          <div className="text-center space-y-6 mb-16">
            <p className="text-lg font-medium text-emerald-900">
              To lock in your guaranteed prices - click below to sell your gold today
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                size="lg"
                className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white px-8 py-6 text-lg"
                asChild
              >
                <Link href="/sell/sell-gold-calculator">
                  Sell Your Gold Now
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="border-emerald-600 text-emerald-700 hover:bg-emerald-50 px-8 py-6 text-lg"
              >
                <Package className="mr-2 h-5 w-5" />
                Order a gold pack to send your items
              </Button>
            </div>
          </div>

          {/* Value Props */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
            {[
              {
                icon: Shield,
                title: 'No Risk',
                description: "Don't risk the gold price moving and guarantee your price today!"
              },
              {
                icon: CheckCircle,
                title: '100% Satisfaction',
                description: 'Or your items back for free. No commitment to sell.'
              },
              {
                icon: ArrowRight,
                title: 'Best Prices 1st Time',
                description: "You don't have to negotiate or haggle!"
              }
            ].map((item) => (
              <div key={item.title} className="bg-white border border-emerald-200 rounded-xl p-8 text-center">
                <div className="flex justify-center mb-4">
                  <div className="bg-emerald-100 p-3 rounded-full">
                    <item.icon className="h-8 w-8 text-emerald-600" />
                  </div>
                </div>
                <h4 className="text-xl font-bold text-emerald-900 mb-3">{item.title}</h4>
                <p className="text-emerald-700">{item.description}</p>
              </div>
            ))}
          </div>
          
        </div>
      </section>

{/* Product/Service Cards Section */}
<section className="py-16 bg-white">
  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
    <h2 className="text-3xl font-bold text-emerald-900 mb-12 text-center">
      Our Gold Selling Services
    </h2>
    
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {/* Sell Scrap Gold */}
      <div className="bg-emerald-50 rounded-xl shadow-lg p-6 border border-emerald-200 hover:shadow-xl transition-shadow cursor-pointer hover:bg-emerald-100 group"
           onClick={() => router.push('/sell/sell-gold-calculator')}>
        <div className="mb-4 h-48 bg-gradient-to-br from-amber-400 to-amber-600 rounded-lg flex items-center justify-center">
          <div className="text-white text-center p-4">
            <Package className="h-16 w-16 mx-auto mb-3" />
            <span className="font-bold text-lg">Sell Scrap Gold</span>
          </div>
        </div>
        <h3 className="text-xl font-bold text-emerald-900 mb-3">Sell Scrap Gold</h3>
        <p className="text-emerald-700 mb-6">
          Sell your gold - top prices paid.
        </p>
        <Button
          variant="outline"
          className="w-full border-amber-500 text-emerald-900 hover:bg-amber-50 group-hover:border-amber-600 group-hover:text-emerald-900"
        >
          Sell Gold
          <ArrowRight className="w-4 h-4 ml-2" />
        </Button>
      </div>

      {/* Order Gold Pack */}
      <div className="bg-emerald-50 rounded-xl shadow-lg p-6 border border-emerald-200 hover:shadow-xl transition-shadow cursor-pointer hover:bg-emerald-100 group"
           onClick={() => router.push('/sell/sell-gold-calculator')}>
        <div className="mb-4 h-48 bg-gradient-to-br from-emerald-500 to-emerald-700 rounded-lg flex items-center justify-center">
          <div className="text-white text-center p-4">
            <Package className="h-16 w-16 mx-auto mb-3" />
            <span className="font-bold text-lg">Order Gold Pack</span>
          </div>
        </div>
        <h3 className="text-xl font-bold text-emerald-900 mb-3">Order Gold Pack</h3>
        <p className="text-emerald-700 mb-6">
          Order a gold pack online
        </p>
        <Button
          variant="outline"
          className="w-full border-amber-500 text-emerald-900 hover:bg-amber-50 group-hover:border-amber-600 group-hover:text-emerald-900"
        >
          Sell Gold
          <ArrowRight className="w-4 h-4 ml-2" />
        </Button>
      </div>

      {/* Sell Jewellery */}
      <div className="bg-emerald-50 rounded-xl shadow-lg p-6 border border-emerald-200 hover:shadow-xl transition-shadow cursor-pointer hover:bg-emerald-100 group"
           onClick={() => router.push('/sell/sell-gold-calculator')}>
        <div className="mb-4 h-48 bg-gradient-to-br from-amber-400 to-yellow-500 rounded-lg flex items-center justify-center">
          <div className="text-white text-center p-4">
            <div className="text-4xl mb-3">💎</div>
            <span className="font-bold text-lg">Sell Jewellery</span>
          </div>
        </div>
        <h3 className="text-xl font-bold text-emerald-900 mb-3">Sell Jewellery</h3>
        <p className="text-emerald-700 mb-6">
          Sell unwanted jewellery for cash.
        </p>
        <Button
          variant="outline"
          className="w-full border-amber-500 text-emerald-900 hover:bg-amber-50 group-hover:border-amber-600 group-hover:text-emerald-900"
        >
          Sell Gold
          <ArrowRight className="w-4 h-4 ml-2" />
        </Button>
      </div>

      {/* Sell Gold Coins */}
      <div className="bg-emerald-50 rounded-xl shadow-lg p-6 border border-emerald-200 hover:shadow-xl transition-shadow cursor-pointer hover:bg-emerald-100 group"
           onClick={() => router.push('/sell/sell-gold-calculator')}>
        <div className="mb-4 h-48 bg-gradient-to-br from-amber-300 to-amber-500 rounded-lg flex items-center justify-center">
          <div className="text-white text-center p-4">
            <div className="text-4xl mb-3">🪙</div>
            <span className="font-bold text-lg">Sell Gold Coins</span>
          </div>
        </div>
        <h3 className="text-xl font-bold text-emerald-900 mb-3">Sell Gold Coins</h3>
        <p className="text-emerald-700 mb-6">
          Sell gold coins for cash.
        </p>
        <Button
          variant="outline"
          className="w-full border-amber-500 text-emerald-900 hover:bg-amber-50 group-hover:border-amber-600 group-hover:text-emerald-900"
        >
          Sell Gold
          <ArrowRight className="w-4 h-4 ml-2" />
        </Button>
      </div>

      {/* Sell Gold Bars */}
      <div className="bg-emerald-50 rounded-xl shadow-lg p-6 border border-emerald-200 hover:shadow-xl transition-shadow cursor-pointer hover:bg-emerald-100 group"
           onClick={() => router.push('/sell/sell-gold-calculator')}>
        <div className="mb-4 h-48 bg-gradient-to-br from-yellow-400 to-amber-500 rounded-lg flex items-center justify-center">
          <div className="text-white text-center p-4">
            <div className="text-4xl mb-3">🥇</div>
            <span className="font-bold text-lg">Sell Gold Bars</span>
          </div>
        </div>
        <h3 className="text-xl font-bold text-emerald-900 mb-3">Sell Gold Bars</h3>
        <p className="text-emerald-700 mb-6">
          Sell your gold bars for cash.
        </p>
        <Button
          variant="outline"
          className="w-full border-amber-500 text-emerald-900 hover:bg-amber-50 group-hover:border-amber-600 group-hover:text-emerald-900"
        >
          Sell Gold
          <ArrowRight className="w-4 h-4 ml-2" />
        </Button>
      </div>

      {/* Sell Watches */}
      <div className="bg-emerald-50 rounded-xl shadow-lg p-6 border border-emerald-200 hover:shadow-xl transition-shadow cursor-pointer hover:bg-emerald-100 group"
           onClick={() => router.push('/sell/sell-gold-calculator')}>
        <div className="mb-4 h-48 bg-gradient-to-br from-gray-400 to-gray-600 rounded-lg flex items-center justify-center">
          <div className="text-white text-center p-4">
            <div className="text-4xl mb-3">⌚</div>
            <span className="font-bold text-lg">Sell Watches</span>
          </div>
        </div>
        <h3 className="text-xl font-bold text-emerald-900 mb-3">Sell Watches</h3>
        <p className="text-emerald-700 mb-6">
          Sell gold watches for cash.
        </p>
        <Button
          variant="outline"
          className="w-full border-amber-500 text-emerald-900 hover:bg-amber-50 group-hover:border-amber-600 group-hover:text-emerald-900"
        >
          Sell Gold
          <ArrowRight className="w-4 h-4 ml-2" />
        </Button>
      </div>

      {/* Sell Dental Gold */}
      <div className="bg-emerald-50 rounded-xl shadow-lg p-6 border border-emerald-200 hover:shadow-xl transition-shadow cursor-pointer hover:bg-emerald-100 group"
           onClick={() => router.push('/sell/sell-gold-calculator')}>
        <div className="mb-4 h-48 bg-gradient-to-br from-blue-400 to-blue-600 rounded-lg flex items-center justify-center">
          <div className="text-white text-center p-4">
            <div className="text-4xl mb-3">🦷</div>
            <span className="font-bold text-lg">Sell Dental Gold</span>
          </div>
        </div>
        <h3 className="text-xl font-bold text-emerald-900 mb-3">Sell Dental Gold</h3>
        <p className="text-emerald-700 mb-6">
          Sell dental gold - fast payment.
        </p>
        <Button
          variant="outline"
          className="w-full border-amber-500 text-emerald-900 hover:bg-amber-50 group-hover:border-amber-600 group-hover:text-emerald-900"
        >
          Sell Gold
          <ArrowRight className="w-4 h-4 ml-2" />
        </Button>
      </div>

      {/* Compare Us */}
      <div className="bg-emerald-50 rounded-xl shadow-lg p-6 border border-emerald-200 hover:shadow-xl transition-shadow cursor-pointer hover:bg-emerald-100 group"
           onClick={() => router.push('/sell/sell-gold-calculator')}>
        <div className="mb-4 h-48 bg-gradient-to-br from-emerald-400 to-emerald-600 rounded-lg flex items-center justify-center">
          <div className="text-white text-center p-4">
            <div className="text-4xl mb-3">📊</div>
            <span className="font-bold text-lg">Compare Us</span>
          </div>
        </div>
        <h3 className="text-xl font-bold text-emerald-900 mb-3">Compare Us</h3>
        <p className="text-emerald-700 mb-6">
          Compare us with other buyers.
        </p>
        <Button
          variant="outline"
          className="w-full border-amber-500 text-emerald-900 hover:bg-amber-50 group-hover:border-amber-600 group-hover:text-emerald-900"
        >
          Compare us
          <ArrowRight className="w-4 h-4 ml-2" />
        </Button>
      </div>
    </div>
  </div>
</section>
      {/* Detailed Price Tables */}
      <section className="py-16 bg-emerald-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-emerald-900 mb-12 text-center">Today's Gold Prices</h2>
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
            {/* Gold Prices Table */}
            <div className="bg-white rounded-xl shadow-sm">
              <div className="bg-emerald-600 text-white p-4 rounded-t-xl">
                <h3 className="text-xl font-bold text-center">Gold Prices</h3>
              </div>
              <div className="p-4">
                <table className="w-full">
                  <tbody>
                    {[
                      { type: 'Gold 9ct', price: '£36.36/G' },
                      { type: 'Gold 10ct', price: '£40.43/G' },
                      { type: 'Gold 12ct', price: '£48.48/G' },
                      { type: 'Gold 14ct', price: '£56.72/G' },
                      { type: 'Gold 15ct', price: '£60.60/G' },
                      { type: 'Gold 18ct', price: '£72.72/G' },
                      { type: 'Gold 21ct', price: '£84.84/G' },
                      { type: 'Gold 22ct', price: '£88.81/G' },
                      { type: 'Gold 24ct', price: '£96.96/G' },
                    ].map((item) => (
                      <tr key={item.type} className="border-b border-emerald-100">
                        <td className="py-3 px-2 text-emerald-900">{item.type}</td>
                        <td className="py-3 px-2 text-right font-bold text-amber-600">{item.price}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Gold Coin Prices */}
            <div className="bg-white rounded-xl shadow-sm">
              <div className="bg-emerald-600 text-white p-4 rounded-t-xl">
                <h3 className="text-xl font-bold text-center">Gold Coin Prices</h3>
              </div>
              <div className="p-4">
                <table className="w-full">
                  <tbody>
                    {[
                      { type: 'Gold Sovereign - Mixed Years', price: '£818.43' },
                      { type: 'Gold Half Sovereign', price: '£405.00' },
                      { type: '1 Oz Gold Krugerrand (Random Year)', price: '£3,443.98' },
                      { type: '1/2 Oz Gold Krugerrand (Mixed Years)', price: '£1,721.48' },
                      { type: '1 Oz Gold Britannia', price: '£3,482.11' },
                      { type: '1 Oz Gold Britannia - Pre 2012', price: '£3,443.98' },
                      { type: '1/2 Oz Gold Britannia - 24ct version', price: '£1,723.11' },
                    ].map((item) => (
                      <tr key={item.type} className="border-b border-emerald-100">
                        <td className="py-3 px-2 text-emerald-900">{item.type}</td>
                        <td className="py-3 px-2 text-right font-bold text-amber-600">{item.price}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Gold Bar Prices */}
            <div className="bg-white rounded-xl shadow-sm">
              <div className="bg-emerald-600 text-white p-4 rounded-t-xl">
                <h3 className="text-xl font-bold text-center">Gold Bar Prices</h3>
              </div>
              <div className="p-4">
                <table className="w-full">
                  <tbody>
                    {[
                      { type: '1g Gold Bar', price: '£110.81' },
                      { type: '5g Gold Bar', price: '£554.05' },
                      { type: '10g Gold Bar', price: '£1,108.11' },
                      { type: '20g Gold Bar', price: '£2,216.21' },
                      { type: '50g Gold Bar', price: '£5,540.54' },
                      { type: '100g Gold Bar', price: '£11,081.07' },
                      { type: '250g Gold Bar', price: '£27,702.68' },
                      { type: '500g Gold Bar', price: '£55,405.37' },
                      { type: '1000g Gold Bar', price: '£110,810.73' },
                      { type: '1 Oz Gold Bar', price: '£3,446.21' },
                    ].map((item) => (
                      <tr key={item.type} className="border-b border-emerald-100">
                        <td className="py-3 px-2 text-emerald-900">{item.type}</td>
                        <td className="py-3 px-2 text-right font-bold text-amber-600">{item.price}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Price Note */}
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-6 mb-8">
            <p className="text-center text-emerald-700">
              <strong>Please note:</strong> although we make every effort to work off the fixed morning price, gold operates on a live and moving market, we therefore reserve the right to work off a live trading price when visiting our store.
            </p>
          </div>

          <div className="text-center">
            <Button
              variant="outline"
              className="border-emerald-600 text-emerald-700 hover:bg-emerald-50"
              asChild
            >
              <Link href="/prices">
                All Gold Prices
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Information Sections */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="space-y-16">
            {/* Fully Insured Section */}
            <div className="bg-gradient-to-r from-emerald-50 to-white border border-emerald-200 rounded-xl p-8">
              <h2 className="text-2xl font-bold text-emerald-900 mb-6">
                Sell Your Gold with Confidence – Fully Insured & Transparent Service
              </h2>
              <div className="text-emerald-700 space-y-4">
                <p>
                  Yes! We provide fully insured gold postage bags covering up to £2,500, ensuring that your valuables are tracked, insured, and secure when you send them to us—giving you peace of mind. As a trusted gold buyer, we are proud to have thousands of 5-star reviews from satisfied customers.
                </p>
                <p>
                  Our mission is to offer a transparent, hassle-free, and best-value gold selling service, so you receive top prices for your gold and precious metals. All items are processed under CCTV surveillance at our secure facility in Hatton Garden, London's renowned jewellery district.
                </p>
                <p>
                  If you choose not to use our insured pre-paid gold bags, we highly recommend using Royal Mail Special Delivery, which ensures your valuables remain insured and trackable throughout the journey.
                </p>
                <p className="font-semibold">
                  Sell your gold quickly, safely, and for the best price today!
                </p>
              </div>
            </div>

            {/* Two Column Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Large Amounts */}
              <div className="bg-emerald-50 rounded-xl p-8">
                <h3 className="text-xl font-bold text-emerald-900 mb-6">
                  Best Way to Sell Gold Over £2,500
                </h3>
                <div className="space-y-4 text-emerald-700">
                  <p>
                    If you are selling gold worth more than £2,500, we recommend splitting your items into two separate parcels to ensure full insurance coverage and safe delivery.
                  </p>
                  <p>
                    For those selling larger volumes of gold, such as gold coins and gold bars, you are welcome to visit our Hatton Garden store in London—no appointment necessary. Our expert team is ready to provide you with a professional, transparent, and secure gold-selling experience.
                  </p>
                </div>
              </div>

              {/* Price Guarantee */}
              <div className="bg-amber-50 rounded-xl p-8">
                <h3 className="text-xl font-bold text-emerald-900 mb-6">
                  Our Price Guarantee – Get the Best Price for Your Gold
                </h3>
                <div className="space-y-4 text-emerald-700">
                  <p>
                    Our Price Guarantee ensures that you receive the best possible price for your gold, based on the latest live market rates. When you sell your gold to us, you are guaranteed to receive the price displayed on screen, provided that the items we receive match the details you listed when selling.
                  </p>
                  <p>
                    Please note that when using our guaranteed price service, you can sell up to £5,000 worth of gold in a single transaction. If you wish to sell more, you will need to lock in a separate sale.
                  </p>
                </div>
              </div>
            </div>

            {/* Payment Process */}
            <div className="bg-white border border-emerald-200 rounded-xl p-8">
              <h3 className="text-xl font-bold text-emerald-900 mb-8">
                When Will I Receive My Payment?
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                  {
                    step: '1',
                    title: 'Gold Received & Verified',
                    description: 'As soon as we receive your gold, we test and authenticate your items.'
                  },
                  {
                    step: '2',
                    title: 'Same-Day Payment',
                    description: 'We use the Faster Payments Service, ensuring the money reaches your bank account on the same day.'
                  },
                  {
                    step: '3',
                    title: 'Secure & Hassle-Free',
                    description: 'All valuables are processed under CCTV surveillance, and payments are sent securely and promptly.'
                  }
                ].map((item) => (
                  <div key={item.step} className="text-center">
                    <div className="w-12 h-12 bg-amber-500 text-white rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-4">
                      {item.step}
                    </div>
                    <h4 className="font-bold text-emerald-900 mb-2">{item.title}</h4>
                    <p className="text-emerald-700">{item.description}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Coins & Bars */}
            <div className="bg-gradient-to-r from-emerald-900 to-emerald-800 text-white rounded-xl p-8">
              <h3 className="text-xl font-bold mb-6">
                Do you pay more for gold coins and bars?
              </h3>
              <p className="text-xl mb-6 font-semibold">
                Yes! We absolutely do. Whether you're a gold investor or simply have gold coins and bars to sell, we offer better-than-scrap prices for these high-value items.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                  {
                    title: 'Higher Gold Purity',
                    description: 'Gold coins and bars are typically 22ct or 24ct, meaning they contain more gold and are worth more than standard jewellery.'
                  },
                  {
                    title: 'Daily Updated Prices',
                    description: 'Our rates are based on the latest LBMA pricing ensuring you receive the most accurate and competitive value for your gold.'
                  },
                  {
                    title: 'Trusted & Transparent',
                    description: 'We are a reputable gold buyer with thousands of 5-star reviews, providing a secure, hassle-free selling experience.'
                  }
                ].map((item) => (
                  <div key={item.title} className="bg-emerald-800/50 rounded-lg p-4">
                    <h4 className="font-bold mb-2">{item.title}</h4>
                    <p className="text-emerald-100">{item.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-16 bg-emerald-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-emerald-900 mb-12 text-center">
            Frequently Asked Questions (FAQs) – Your Guide to Selling Gold with Confidence
          </h2>
          
          <div className="space-y-6">
            {[
              {
                q: 'Where can I check today\'s gold prices?',
                a: 'You can find out the price of 9ct gold today by checking our website. We display all the prices of the different carats of gold clearly. The gold price is at an all time high and you will be amazed at how much cash you can get for selling gold.'
              },
              {
                q: 'How do I find today\'s scrap gold price?',
                a: 'Today\'s scrap gold price is shown clearly on our website. We buy scrap gold at the highest prices. If you are looking to sell scrap gold in the UK then we will pay you the UK\'s best price for scrap gold.'
              },
              {
                q: 'Is it safe to sell gold in the UK?',
                a: 'The first thing to remember when choosing a gold buyer is check out their reputation. We have been trading for over 10 years and have a 5* rating on Trustpilot with thousands of 5* reviews for buying gold in the UK.'
              },
              {
                q: 'When is the best time to sell my gold?',
                a: 'Gold is at an all-time high; this makes it a great time to sell gold in the UK. Selling your gold to us guarantees fantastic customer service, transparent process and the highest prices for your gold.'
              },
              {
                q: 'How is gold weight measured?',
                a: 'We measure the weight of gold in grams and you can see the exact value of 1g of gold by checking out the prices section of our website. As gold is near historic highs you will be surprised to learn how much money you get for 1g of gold.'
              },
              {
                q: 'Where should I sell my gold?',
                a: 'The answer is easy. Do you want the highest price for your gold? Do you want to sell to the UK\'s number one gold buyers? Do you want unparalleled customer service? Do you want same day payment? If the answer to those questions is yes then you should sell your gold to us.'
              }
            ].map((faq, index) => (
              <div key={index} className="bg-white rounded-lg p-6 shadow-sm">
                <h3 className="text-lg font-bold text-emerald-900 mb-3">{faq.q}</h3>
                <p className="text-emerald-700">{faq.a}</p>
              </div>
            ))}
          </div>

          {/* Final CTA */}
          <div className="mt-12 text-center">
            <div className="inline-flex items-center justify-center space-x-4 bg-white rounded-full px-8 py-4 shadow-lg">
              <MapPin className="h-6 w-6 text-emerald-600" />
              <div>
                <p className="font-bold text-emerald-900">Visit Our Store</p>
                <p className="text-sm text-emerald-700">Open Monday to Friday, 9am to 4pm</p>
              </div>
              <div className="h-8 w-px bg-emerald-200"></div>
              <Clock className="h-6 w-6 text-emerald-600" />
              <div>
                <p className="font-bold text-emerald-900">Same-Day Payment</p>
                <p className="text-sm text-emerald-700">Get paid the same day via bank transfer</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </MainLayout>
  );
}