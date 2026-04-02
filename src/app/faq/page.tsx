'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ChevronDown, Calculator, Shield, CreditCard, Truck, Package, Clock, HelpCircle, MapPin, Phone, Mail, Scale, Gem, Coins, BarChart } from 'lucide-react';
import MainLayout from '@/components/layout/main-layout';
import { Button } from '@/components/ui/button';

interface HelpItem {
  id: string;
  question: string;
  answer: string | React.ReactNode;
  category: 'popular' | 'selling' | 'payment' | 'delivery' | 'buying' | 'general';
  icon: React.ReactNode;
}

const helpItems: HelpItem[] = [
  // POPULAR SECTION
  {
    id: 'online-calculator',
    question: 'How does your online gold price calculator work?',
    answer: 'Our easy-to-use online calculator provides instant valuations for scrap gold, silver, coins, and bars. Simply enter the weight or quantity, click "Calculate Price," and see your result instantly. We guarantee the price you see is the price you\'ll receive when you lock it in.',
    category: 'popular',
    icon: <Calculator className="w-5 h-5" />
  },
  {
    id: 'price-guarantee',
    question: 'Do you guarantee your prices?',
    answer: 'Yes! We are one of the few UK gold buyers who allow you to lock in prices. The price displayed on screen is guaranteed when you proceed with the sale. Prices are updated daily using LBMA rates for accuracy.',
    category: 'popular',
    icon: <Shield className="w-5 h-5" />
  },
  {
    id: 'visit-store',
    question: 'Can I visit your store to sell directly?',
    answer: 'Absolutely! We have a secure counter at our London office. No appointment is needed during business hours: Monday-Friday, 9am-5pm. Bring your items for an instant, no-obligation valuation.',
    category: 'popular',
    icon: <MapPin className="w-5 h-5" />
  },
  
  // SELLING GOLD SECTION
  {
    id: 'what-we-buy',
    question: 'What types of gold do you buy?',
    answer: 'We buy all types and carats of gold including jewellery, scrap gold, coins, and bars. We also purchase silver, platinum, and palladium. Hallmarked and un-hallmarked items receive the same price after testing.',
    category: 'selling',
    icon: <Gem className="w-5 h-5" />
  },
  {
    id: 'destructive-testing',
    question: 'What is destructive testing?',
    answer: (
      <div className="space-y-2">
        <p>To provide accurate valuations, we may use:</p>
        <ul className="list-disc pl-5 space-y-1">
          <li><strong>Acid Testing:</strong> Determines gold carat purity</li>
          <li><strong>Filing & Stone Removal:</strong> Stones are removed and gold may be filed</li>
          <li><strong>X-ray Analysis:</strong> Used for coins and bars</li>
        </ul>
        <p className="pt-2"><strong>Important:</strong> This process is irreversible. Watches cannot be reassembled after movement removal.</p>
      </div>
    ),
    category: 'selling',
    icon: <Scale className="w-5 h-5" />
  },
  {
    id: 'stone-removal',
    question: 'What happens to gemstones in my jewellery?',
    answer: 'All stones left in your metal are non-returnable and are either crushed during processing or melted. If you wish to keep your stones, you must remove them before sending items to us. We do not offer stone removal services.',
    category: 'selling',
    icon: <Gem className="w-5 h-5" />
  },
  {
    id: 'hallmarks',
    question: 'What are hallmarks and how do they affect pricing?',
    answer: 'Hallmarks are official UK marks guaranteeing metal content. Common values: .999 (24ct/99.9%), .916 (22ct/91.6%), .750 (18ct/75%), .375 (9ct/37.5%). We pay the same for hallmarked and un-hallmarked items after testing.',
    category: 'selling',
    icon: <Shield className="w-5 h-5" />
  },
  {
    id: 'selling-coins',
    question: 'How do I sell gold coins and bars?',
    answer: 'We offer competitive prices based on LBMA rates. For coins in gold settings, you\'re paid for both the coin and mounting. Subtract approximately: 8g for Sovereigns, 4g for Half Sovereigns, 34g for 1oz coins from total weight for mount weight.',
    category: 'selling',
    icon: <Coins className="w-5 h-5" />
  },
  
  // PAYMENT SECTION
  {
    id: 'payment-methods-selling',
    question: 'What payment methods do you offer when I sell?',
    answer: (
      <div className="space-y-2">
        <p>All payments are made same-day:</p>
        <ul className="list-disc pl-5 space-y-1">
          <li><strong>Bank Transfer:</strong> Faster Payments, clears within 2 hours</li>
          <li><strong>PayPal:</strong> Sent directly to your account (charges may apply)</li>
          <li><strong>Cheque:</strong> Dispatched via Royal Mail 1st Class</li>
          <li><strong>Cash:</strong> Available in-store only, £8,000 limit per household annually</li>
        </ul>
      </div>
    ),
    category: 'payment',
    icon: <CreditCard className="w-5 h-5" />
  },
  {
    id: 'id-requirements',
    question: 'What ID do I need to provide?',
    answer: 'To comply with anti-money laundering regulations:',
    category: 'payment',
    icon: <Shield className="w-5 h-5" />
  },
  {
    id: 'payment-timeline',
    question: 'How quickly will I receive payment?',
    answer: 'We process payments the same day your items are verified. Bank transfers typically clear within 2 hours, PayPal payments are instant, and cheques are dispatched via next-day delivery.',
    category: 'payment',
    icon: <Clock className="w-5 h-5" />
  },
  
  // DELIVERY SECTION
  {
    id: 'sending-items',
    question: 'How do I send my items to you?',
    answer: (
      <div className="space-y-2">
        <p>Two secure options:</p>
        <ol className="list-decimal pl-5 space-y-2">
          <li><strong>Request a Gold Pack:</strong> We send a pre-paid Special Delivery pack with your unique Enquiry ID</li>
          <li><strong>Royal Mail Special Delivery:</strong> Send items yourself with tracking and insurance up to £2,500</li>
        </ol>
        <p className="pt-2"><strong>Always include:</strong> Your 6-digit Enquiry ID, full name, and contact details inside the parcel.</p>
      </div>
    ),
    category: 'delivery',
    icon: <Truck className="w-5 h-5" />
  },
  {
    id: 'tracking-insurance',
    question: 'Is my shipment tracked and insured?',
    answer: 'Yes! Royal Mail Special Delivery provides full tracking with guaranteed next-working-day delivery by 1pm. Insurance is included up to £2,500 per parcel. For higher values, split items across multiple insured parcels.',
    category: 'delivery',
    icon: <Shield className="w-5 h-5" />
  },
  {
    id: 'return-non-gold',
    question: 'Can I get non-gold items returned?',
    answer: 'If requested, we return non-gold items within 2 working days via Special Delivery (£8.95 charge). Unrequested items are stored for 1 month then destroyed. All stones left in metal are non-returnable.',
    category: 'delivery',
    icon: <Package className="w-5 h-5" />
  },
  
  // BUYING GOLD SECTION
  {
    id: 'payment-methods-buying',
    question: 'How can I pay when buying from you?',
    answer: (
      <div className="space-y-2">
        <p>We accept:</p>
        <ul className="list-disc pl-5 space-y-1">
          <li><strong>Bank Transfer:</strong> Most secure, no transaction limits, fastest processing</li>
          <li><strong>Credit/Debit Card:</strong> Online up to £10,000, in-store Chip & Pin up to £1,500</li>
          <li><strong>Cash:</strong> In-store only, £8,000 limit per household annually</li>
        </ul>
        <p className="pt-2">Bank transfers provide direct, traceable transactions with the lowest fraud risk.</p>
      </div>
    ),
    category: 'buying',
    icon: <CreditCard className="w-5 h-5" />
  },
  {
    id: 'order-processing',
    question: 'What happens after I place an order?',
    answer: 'After payment confirmation, we email you with dispatch notification. Orders can be collected at our London store, delivered to your address, or stored in our secure vaults. Bank transfers require your order reference number for processing.',
    category: 'buying',
    icon: <Clock className="w-5 h-5" />
  },
  
  // GENERAL SECTION
  {
    id: 'store-location',
    question: 'Where is your store located?',
    answer: 'Titan Forge Metals, London. Nearest tube: Chancery Lane or Farringdon (7 min walk). Parking available at NCP Saffron Hill. Open Monday-Friday, 9am-5pm.',
    category: 'general',
    icon: <MapPin className="w-5 h-5" />
  },
  {
    id: 'contact-options',
    question: 'How can I contact you for help?',
    answer: 'Phone: 0207 404 4000 (business hours) • Email: support@titanforgemetals.com • In-person: Visit our London showroom • Online: Use our contact form with 24-hour response guarantee.',
    category: 'general',
    icon: <Phone className="w-5 h-5" />
  },
  {
    id: 'weight-estimation',
    question: 'What if I don\'t know the weight or carat?',
    answer: 'Use kitchen scales for approximate weight (we don\'t accept Post Office receipts). List items under your best carat estimate in our online form notes section. We test and validate everything upon arrival.',
    category: 'general',
    icon: <Scale className="w-5 h-5" />
  },
  {
    id: 'other-metals',
    question: 'Do you buy metals other than gold?',
    answer: 'Yes! We purchase silver, platinum, and palladium in jewellery, bars, and coins. Check our "Sell Gold" form for current rates or contact us directly for specific valuations.',
    category: 'general',
    icon: <BarChart className="w-5 h-5" />
  }
];

const categories = [
  { id: 'popular', name: 'Most Popular Questions', icon: <HelpCircle className="w-5 h-5" />, color: 'bg-emerald-600' },
  { id: 'selling', name: 'Selling Gold & Silver', icon: <Gem className="w-5 h-5" />, color: 'bg-amber-600' },
  { id: 'payment', name: 'Payment Information', icon: <CreditCard className="w-5 h-5" />, color: 'bg-blue-600' },
  { id: 'delivery', name: 'Delivery & Shipping', icon: <Truck className="w-5 h-5" />, color: 'bg-purple-600' },
  { id: 'buying', name: 'Buying Gold', icon: <Coins className="w-5 h-5" />, color: 'bg-amber-700' },
  { id: 'general', name: 'General Questions', icon: <Shield className="w-5 h-5" />, color: 'bg-emerald-700' },
];

export default function HelpAdvicePage() {
  const [activeCategory, setActiveCategory] = useState('popular');
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set(['online-calculator', 'price-guarantee']));

  const toggleItem = (id: string) => {
    const newExpanded = new Set(expandedItems);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedItems(newExpanded);
  };

  const filteredItems = helpItems.filter(item => item.category === activeCategory);

  return (
    <MainLayout>
      {/* Hero Section */}
      <section className="relative py-12 md:py-5 bg-gradient-to-r from-emerald-800 to-emerald-900 text-white overflow-hidden">
        <div className="absolute inset-0 bg-[url('/pattern.svg')] opacity-10"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="flex justify-center mb-4">

            </div>
            <h1 className="text-3xl md:text-4xl lg:text-3xl font-bold mb-6">
              Help & Advice Centre
            </h1>
            <p className="text-[18px] max-w-1xl">
              Welcome to our Help & Advice Centre, created to address the most common questions about buying and selling gold and silver. If you can’t find the information you’re looking for here or need further assistance, please feel free to get in touch with us.
            </p>
          {/* 
            <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                size="lg"
                style={{
                  backgroundColor: '#d4af37',
                  color: '#1a472a'
                }}
                className="hover:bg-amber-500 shadow-lg"
                asChild
              >
                <Link href="/sell">
                  <Calculator className="w-5 h-5 mr-2" />
                  Get Instant Valuation
                </Link>
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="border-white text-white hover:bg-white/10"
                asChild
              >
                <Link href="/contact">
                  <Phone className="w-5 h-5 mr-2" />
                  Contact Support
                </Link>
              </Button>
            </div> */}
          </div>
        </div>
      </section>

      {/* Categories Navigation */}
      <section className="py-8 bg-emerald-50 sticky top-0 z-10 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap gap-2 justify-center">
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => setActiveCategory(category.id)}
                className={`px-5 py-3 rounded-xl font-medium transition-all flex items-center gap-2 ${activeCategory === category.id
                    ? `${category.color} text-white shadow-lg`
                    : 'bg-white text-emerald-800 hover:bg-emerald-100 border border-emerald-200'
                  }`}
              >
                {category.icon}
                {category.name}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/*{/* Main Content */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            {/* Sidebar */}
            <div className="lg:col-span-1">
              <div className="bg-emerald-50 rounded-xl p-6 border border-emerald-100 sticky top-32">
                <h3 className="font-bold text-emerald-900 mb-4 flex items-center gap-2">
                  <HelpCircle className="w-5 h-5" />
                  Quick Links
                </h3>
                <ul className="space-y-3">
                  {categories.map((category) => (
                    <li key={category.id}>
                      <button
                        onClick={() => setActiveCategory(category.id)}
                        className={`w-full text-left px-3 py-2 rounded-lg transition-all ${activeCategory === category.id
                            ? 'bg-white text-emerald-700 font-medium shadow-sm border border-emerald-200'
                            : 'text-emerald-600 hover:bg-white hover:text-emerald-700'
                          }`}
                      >
                        <div className="flex items-center gap-2">
                          {category.icon}
                          {category.name}
                        </div>
                      </button>
                    </li>
                  ))}
                </ul>
                
                <div className="mt-8 pt-6 border-t border-emerald-200">
                  <h4 className="font-bold text-emerald-900 mb-3">Need More Help?</h4>
                  <div className="space-y-3">
                    <Button
                      className="w-full justify-start"
                      variant="outline"
                      style={{
                        borderColor: '#d4af37',
                        color: '#1a472a'
                      }}
                      asChild
                    >
                      <Link href="/contact">
                        <Mail className="w-4 h-4 mr-2" />
                        Email Support
                      </Link>
                    </Button>
                    {/*<Button
                      className="w-full justify-start"
                      style={{
                        backgroundColor: '#d4af37',
                        color: '#1a472a'
                      }}
                      asChild
                    >
                      <Link href="tel:02074044000">
                        <Phone className="w-4 h-4 mr-2" />
                        Call 0207 404 4000
                      </Link>
                    </Button>*/}
                  </div>
                </div>
              </div>
            </div>

            {/* FAQ Content */}
            <div className="lg:col-span-3">
              <div className="mb-8">
                <h2 className="text-3xl font-bold text-emerald-900 mb-2">
                  {categories.find(c => c.id === activeCategory)?.name}
                </h2>
                <p className="text-emerald-700">
                  Find answers to common questions about {activeCategory === 'selling' ? 'selling your precious metals' : 
                  activeCategory === 'buying' ? 'buying gold and silver' : 
                  activeCategory === 'payment' ? 'payment methods and processing' :
                  activeCategory === 'delivery' ? 'shipping and insurance' : 'our services'}.
                </p>
              </div>

              <div className="space-y-6">
                {filteredItems.map((item) => (
                  <div
                    key={item.id}
                    className="bg-white rounded-xl shadow-lg border border-emerald-100 overflow-hidden hover:shadow-xl transition-shadow"
                  >
                    <button
                      onClick={() => toggleItem(item.id)}
                      className="w-full px-6 py-5 flex items-center justify-between hover:bg-emerald-50 transition-colors text-left"
                    >
                      <div className="flex items-start gap-4">
                        <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                          {item.icon}
                        </div>
                        <div>
                          <h3 className="text-lg font-semibold text-emerald-900">
                            {item.question}
                          </h3>
                        </div>
                      </div>
                      <ChevronDown
                        className={`w-5 h-5 text-emerald-600 flex-shrink-0 transition-transform ${expandedItems.has(item.id) ? 'rotate-180' : ''
                          }`}
                      />
                    </button>

                    {expandedItems.has(item.id) && (
                      <div className="px-6 pb-5 pt-2 border-t border-emerald-100">
                        <div className="pl-14">
                          <div className="prose prose-emerald max-w-none">
                            {typeof item.answer === 'string' ? (
                              <p className="text-emerald-700 leading-relaxed">{item.answer}</p>
                            ) : (
                              item.answer
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Category-specific CTA */}
              <div className="mt-12 pt-8 border-t border-emerald-100">
                {activeCategory === 'selling' && (
                  <div className="bg-gradient-to-r from-amber-50 to-amber-100 rounded-xl p-6 border border-amber-200">
                    <h3 className="text-xl font-bold text-amber-900 mb-3">Ready to Sell?</h3>
                    <p className="text-amber-800 mb-4">Get an instant guaranteed price for your gold, silver, or other precious metals.</p>
                    <Button
                      size="lg"
                      style={{
                        backgroundColor: '#d4af37',
                        color: '#1a472a'
                      }}
                      className="hover:bg-amber-500 shadow-lg"
                      asChild
                    >
                      <Link href="/sell">
                        <Calculator className="w-5 h-5 mr-2" />
                        Start Selling Now
                      </Link>
                    </Button>
                  </div>
                )}

                {activeCategory === 'buying' && (
                  <div className="bg-gradient-to-r from-emerald-50 to-emerald-100 rounded-xl p-6 border border-emerald-200">
                    <h3 className="text-xl font-bold text-emerald-900 mb-3">Ready to Buy?</h3>
                    <p className="text-emerald-800 mb-4">Browse our selection of gold and silver coins, bars, and investment products.</p>
                    <Button
                      size="lg"
                      style={{
                        backgroundColor: '#1a472a',
                        color: 'white'
                      }}
                      className="hover:bg-emerald-800 shadow-lg"
                      asChild
                    >
                      <Link href="/products">
                        <Coins className="w-5 h-5 mr-2" />
                        View Products
                      </Link>
                    </Button>
                  </div>
                )}

                {(activeCategory === 'payment' || activeCategory === 'delivery' || activeCategory === 'general') && (
                  <div className="bg-emerald-50 rounded-xl p-6 border border-emerald-100">
                    {/*<h3 className="text-xl font-bold text-emerald-900 mb-3">Still Have Questions?</h3>
                    <p className="text-emerald-700 mb-4">Our customer support team is here to help with any additional questions.</p>
                    {/*<div className="flex flex-wrap gap-4">
                      <Button
                        variant="outline"
                        style={{
                          borderColor: '#d4af37',
                          color: '#1a472a'
                        }}
                        className="hover:bg-amber-50"
                        asChild
                      >
                        <Link href="/contact">
                          <Mail className="w-5 h-5 mr-2" />
                          Send Message
                        </Link>
                      </Button>
                      <Button
                        style={{
                          backgroundColor: '#1a472a',
                          color: 'white'
                        }}
                        className="hover:bg-emerald-800"
                        asChild
                      >
                        <Link href="tel:02074044000">
                          <Phone className="w-5 h-5 mr-2" />
                          Call Now
                        </Link>
                      </Button>
                    </div>*/}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-16 bg-emerald-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-emerald-900 mb-4">
              Get in Touch
            </h2>
            <p className="text-lg text-emerald-700 max-w-2xl mx-auto">
              Can't find what you're looking for? Our team is ready to help.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/*<div className="bg-white rounded-xl p-6 text-center border border-emerald-100 shadow-sm">
              <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Phone className="w-6 h-6 text-emerald-600" />
              </div>
              <h3 className="font-bold text-emerald-900 mb-2">Call Us</h3>
              <p className="text-emerald-600 text-sm mb-2">Monday-Friday, 9am-5pm</p>
              <p className="text-emerald-800 font-bold text-lg">0207 404 4000</p>
            </div>*/}

            <div className="bg-white rounded-xl p-8 text-center border border-emerald-100 shadow-sm">
              <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Mail className="w-6 h-6 text-emerald-600" />
              </div>
              <h3 className="font-bold text-emerald-900 mb-4 text-lg">Email Us</h3>
              <p className="text-emerald-800 font-bold text-lg">admin@titanforgemetals.com</p>
            </div>

            <div className="bg-white rounded-xl p-8 text-center border border-emerald-100 shadow-sm">
              <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <MapPin className="w-6 h-6 text-emerald-600" />
              </div>
              <h3 className="font-bold text-emerald-900 mb-2 text-lg">Visit Us</h3>
              <p className="text-emerald-600 text-sm mb-2">Titan Forge Metals, Suite 8A, 1st Floor, 34-35 Hatton Gardens,London, EC1N 8DX</p>
              <p className="text-emerald-800 font-bold text-sm">Monday-Friday, 9am-5pm</p>
            </div>
          </div>
        </div>
      </section>

      {/* FAQPage JSON-LD */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            "mainEntity": [
              {
                "@type": "Question",
                "name": "How does your online gold price calculator work?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "Our easy-to-use online calculator provides instant valuations for scrap gold, silver, coins, and bars. Simply enter the weight or quantity, click \"Calculate Price,\" and see your result instantly. We guarantee the price you see is the price you'll receive when you lock it in."
                }
              },
              {
                "@type": "Question",
                "name": "Do you guarantee your prices?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "Yes! We are one of the few UK gold buyers who allow you to lock in prices. The price displayed on screen is guaranteed when you proceed with the sale. Prices are updated daily using LBMA rates for accuracy."
                }
              },
              {
                "@type": "Question",
                "name": "Can I visit your store to sell directly?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "Absolutely! We have a secure counter at our London office. No appointment is needed during business hours: Monday-Friday, 9am-5pm. Bring your items for an instant, no-obligation valuation."
                }
              },
              {
                "@type": "Question",
                "name": "What types of gold do you buy?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "We buy all types and carats of gold including jewellery, scrap gold, coins, and bars. We also purchase silver, platinum, and palladium. Hallmarked and un-hallmarked items receive the same price after testing."
                }
              },
              {
                "@type": "Question",
                "name": "What are hallmarks and how do they affect pricing?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "Hallmarks are official UK marks guaranteeing metal content. Common values: .999 (24ct/99.9%), .916 (22ct/91.6%), .750 (18ct/75%), .375 (9ct/37.5%). We pay the same for hallmarked and un-hallmarked items after testing."
                }
              },
              {
                "@type": "Question",
                "name": "What payment methods do you offer when I sell?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "All payments are made same-day. We offer Bank Transfer (Faster Payments, clears within 2 hours), PayPal (sent directly to your account), Cheque (dispatched via Royal Mail 1st Class), and Cash (available in-store only, £8,000 limit per household annually)."
                }
              },
              {
                "@type": "Question",
                "name": "How quickly will I receive payment?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "We process payments the same day your items are verified. Bank transfers typically clear within 2 hours, PayPal payments are instant, and cheques are dispatched via next-day delivery."
                }
              },
              {
                "@type": "Question",
                "name": "How do I send my items to you?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "You have two secure options: Request a Gold Pack (we send a pre-paid Special Delivery pack with your unique Enquiry ID) or use Royal Mail Special Delivery (send items yourself with tracking and insurance up to £2,500). Always include your 6-digit Enquiry ID, full name, and contact details inside the parcel."
                }
              },
              {
                "@type": "Question",
                "name": "Is my shipment tracked and insured?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "Yes! Royal Mail Special Delivery provides full tracking with guaranteed next-working-day delivery by 1pm. Insurance is included up to £2,500 per parcel. For higher values, split items across multiple insured parcels."
                }
              },
              {
                "@type": "Question",
                "name": "Where is your store located?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "Titan Forge Metals, Suite 8A, 1st Floor, 34-35 Hatton Gardens, London, EC1N 8DX. Nearest tube: Chancery Lane or Farringdon (7 min walk). Open Monday-Friday, 9am-5pm."
                }
              },
              {
                "@type": "Question",
                "name": "Do you buy metals other than gold?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "Yes! We purchase silver, platinum, and palladium in jewellery, bars, and coins. Check our \"Sell Gold\" form for current rates or contact us directly for specific valuations."
                }
              }
            ]
          })
        }}
      />

      {/* Final CTA */}
      <section className="py-16 bg-gradient-to-r from-emerald-100 to-emerald-100 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl text-emerald-900 font-bold mb-6">
            Start Your Journey with Titan Forge Metals
          </h2>
          <p className="text-xl text-emerald-900 mb-8 max-w-2xl mx-auto leading-relaxed">
            Whether you're buying or selling, we're here to provide expert guidance and the best value in precious metals.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              size="lg"
              style={{
                backgroundColor: '#d4af37',
                color: '#1a472a'
              }}
              className="hover:bg-amber-500 shadow-lg"
              asChild
            >
              <Link href="/sell">
                <Calculator className="w-5 h-5 mr-2" />
                Sell Your Items
              </Link>
            </Button>
            <Button
              size="lg"
              variant="outline"
              className=" text-emerald-800 bg-emerald-900/10"
              asChild
            >
              <Link href="/products">
                <Coins className="w-5 h-5 mr-2" />
                Browse Products
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </MainLayout>
  );
}