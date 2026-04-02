import React from 'react';
import Link from 'next/link';
import { Truck, Shield, Clock, Package, CheckCircle, AlertCircle, ArrowRight, Phone, Mail } from 'lucide-react';
import MainLayout from '@/components/layout/main-layout';

export const metadata = {
  title: 'Delivery Information — Royal Mail Special Delivery | Titan Forge Metals',
  description: 'How Titan Forge Metals ships your precious metals orders using Royal Mail Special Delivery Guaranteed — fully insured, tracked, and next-day delivery.',
};

const deliverySteps = [
  {
    step: '1',
    title: 'Order Confirmed',
    description: 'Once your order is confirmed and payment is received, we begin carefully preparing and packing your items in our secure facility.',
    icon: CheckCircle,
  },
  {
    step: '2',
    title: 'Professional Packaging',
    description: 'Items are wrapped in protective materials, placed in tamper-evident packaging and sealed. Bullion is double-boxed for additional protection.',
    icon: Package,
  },
  {
    step: '3',
    title: 'Dispatched via Royal Mail Special Delivery',
    description: 'Your parcel is handed directly to Royal Mail and scanned into their tracked system. You receive a tracking number by email.',
    icon: Truck,
  },
  {
    step: '4',
    title: 'Delivered by 1pm Next Working Day',
    description: 'Royal Mail Special Delivery Guaranteed® delivers by 1pm on the next working day (Monday–Saturday, excluding bank holidays).',
    icon: Clock,
  },
];

const faqs = [
  {
    q: 'Why does Titan Forge Metals use Royal Mail Special Delivery?',
    a: "Royal Mail Special Delivery Guaranteed® is the UK's most trusted tracked and insured postal service for high-value items. It provides next working day delivery by 1pm, end-to-end tracking, and built-in compensation cover. Every parcel is signed for on delivery, creating a verified chain of custody.",
  },
  {
    q: 'Is my order insured during transit?',
    a: "Yes. Royal Mail Special Delivery Guaranteed® includes up to £750 of compensation as standard. For higher-value orders, Titan Forge Metals purchases additional declared value cover through Royal Mail to ensure your full order value is protected during transit.",
  },
  {
    q: 'What are the delivery timeframes?',
    a: 'Orders dispatched on a working day will be delivered by 1pm the next working day. Orders placed after the daily cut-off (typically 2pm) or on weekends/bank holidays are dispatched on the next available working day.',
  },
  {
    q: 'Can I track my parcel?',
    a: "Yes. Once your order is dispatched, you'll receive a Royal Mail tracking number by email. You can track your parcel in real time at royalmail.com or via the Royal Mail app.",
  },
  {
    q: 'What if nobody is home to sign for the delivery?',
    a: "Royal Mail will leave a 'Something for You' card and attempt redelivery or hold the parcel at your local Delivery Office for collection. For security, parcels containing precious metals cannot be left without a signature.",
  },
  {
    q: 'Do you deliver to PO Boxes?',
    a: 'No. For security reasons, all precious metals orders must be delivered to a physical, verifiable address where a signature can be obtained.',
  },
  {
    q: 'What happens if my parcel arrives damaged or is lost?',
    a: "Please contact Titan Forge Metals immediately at accounts@titanforgemetals.co.uk. We will raise a claim with Royal Mail on your behalf. All our shipments are fully insured, so you will not be left out of pocket. Do not discard any packaging — it may be required as evidence.",
  },
  {
    q: 'Do you offer international shipping?',
    a: "Currently, Titan Forge Metals ships within the UK only. We use Royal Mail Special Delivery Guaranteed® exclusively for domestic shipments. Please contact us if you have a specific enquiry regarding international delivery.",
  },
];

export default function DeliveryPage() {
  return (
    <MainLayout>
      {/* Hero */}
      <section
        className="relative text-white overflow-hidden min-h-[50vh] flex items-center"
        style={{
          background: `linear-gradient(135deg, #0D5C3D 0%, #0A4A32 25%, #083928 50%, #06281E 75%, #020D09 100%)`,
        }}
      >
        <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at top right, rgba(212,175,55,0.2) 0%, transparent 55%)' }} />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 w-full">
          <div className="max-w-3xl">
            <div className="flex items-center gap-3 mb-4">
              <Truck className="w-8 h-8 text-amber-400" />
              <span className="text-amber-300 font-semibold uppercase tracking-wider text-sm">Secure &amp; Insured Shipping</span>
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-6">
              How Titan Forge Metals Delivers Your Order
            </h1>
            <p className="text-xl text-emerald-100 leading-relaxed">
              Every order is shipped using Royal Mail Special Delivery Guaranteed® — the UK's most trusted tracked and insured service for high-value parcels.
            </p>
          </div>
        </div>
      </section>

      {/* Key facts bar */}
      <section className="bg-amber-500 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 text-emerald-900">
            {[
              { label: 'Service', value: 'Royal Mail Special Delivery®' },
              { label: 'Delivery', value: 'Next Working Day by 1pm' },
              { label: 'Tracking', value: 'End-to-End, Real-Time' },
              { label: 'Signature', value: 'Required on Delivery' },
            ].map(item => (
              <div key={item.label} className="text-center">
                <p className="text-xs font-semibold uppercase tracking-wider opacity-75 mb-1">{item.label}</p>
                <p className="font-bold text-sm">{item.value}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Royal Mail Special Delivery */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-4xl font-bold text-emerald-900 mb-6">Why Royal Mail Special Delivery?</h2>
              <p className="text-emerald-700 text-lg leading-relaxed mb-4">
                When shipping precious metals, there is no room for compromise. Royal Mail Special Delivery Guaranteed® is the UK's premier tracked and insured postal service — used by banks, jewellers, and precious metal dealers nationwide.
              </p>
              <p className="text-emerald-700 text-lg leading-relaxed mb-6">
                Unlike standard courier services, every Special Delivery item is individually barcoded and tracked through the entire Royal Mail network. Delivery requires a signature, creating a legally verifiable proof of receipt.
              </p>
              <div className="space-y-3">
                {[
                  'Fully tracked from collection to doorstep',
                  'Signature required — no items left unattended',
                  'Built-in insurance cover for high-value items',
                  'Guaranteed next working day delivery by 1pm',
                  'Available 6 days a week (Monday–Saturday)',
                  'Operated by Royal Mail — the UK\'s national postal service',
                ].map((point, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />
                    <span className="text-emerald-700">{point}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-emerald-900 rounded-2xl p-10 text-white">
              <Shield className="w-12 h-12 text-amber-400 mb-6" />
              <h3 className="text-2xl font-bold mb-4">Your Order is Fully Insured</h3>
              <p className="text-emerald-200 leading-relaxed mb-4">
                Royal Mail Special Delivery Guaranteed® includes up to £750 of compensation as standard. For orders above this value, Titan Forge Metals purchases additional declared value cover to ensure <strong className="text-white">your entire order is insured at full value</strong> during transit.
              </p>
              <p className="text-emerald-200 leading-relaxed">
                In the unlikely event of loss or damage, Titan Forge Metals handles the entire claims process with Royal Mail on your behalf. You will not be left out of pocket.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Delivery Process */}
      <section className="py-20 bg-gradient-to-b from-emerald-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <h2 className="text-4xl font-bold text-emerald-900 mb-4">The Delivery Process</h2>
            <p className="text-emerald-700 text-lg max-w-2xl mx-auto">From packing table to your door — here is exactly how we handle your order.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {deliverySteps.map((s) => {
              const Icon = s.icon;
              return (
                <div key={s.step} className="bg-white rounded-2xl p-6 shadow-md border border-emerald-100 relative">
                  <div className="w-10 h-10 bg-emerald-900 text-white rounded-full flex items-center justify-center font-bold text-lg mb-4">
                    {s.step}
                  </div>
                  <Icon className="w-6 h-6 text-amber-500 mb-3" />
                  <h3 className="text-lg font-bold text-emerald-900 mb-2">{s.title}</h3>
                  <p className="text-emerald-600 text-sm leading-relaxed">{s.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Packaging */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div className="bg-amber-50 rounded-2xl p-8 border border-amber-100">
              <h3 className="text-2xl font-bold text-emerald-900 mb-6 flex items-center gap-2">
                <Package className="w-6 h-6 text-amber-500" />
                Our Packaging Standards
              </h3>
              <div className="space-y-4">
                {[
                  { title: 'Discreet External Packaging', desc: 'No markings on the outside that identify the contents as precious metals.' },
                  { title: 'Tamper-Evident Seals', desc: 'All parcels are sealed with tamper-evident tape that shows visible signs of interference.' },
                  { title: 'Double-Boxing for Bullion', desc: 'Coins and bars are first placed in individual protective holders, then double-boxed.' },
                  { title: 'Cushioning Material', desc: 'Internal padding prevents movement and protects against impact during transit.' },
                  { title: 'Weight Compliance', desc: "We ensure all parcels comply with Royal Mail's maximum weight limits for Special Delivery." },
                ].map((item, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-emerald-600 mt-0.5 shrink-0" />
                    <div>
                      <p className="font-semibold text-emerald-900 text-sm">{item.title}</p>
                      <p className="text-emerald-600 text-sm">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <h2 className="text-4xl font-bold text-emerald-900 mb-6">Safe, Discreet and Secure</h2>
              <p className="text-emerald-700 text-lg leading-relaxed mb-4">
                We take the security of your delivery seriously. All outbound parcels from Titan Forge Metals are packaged in plain, unmarked boxes to ensure no external indication of the contents.
              </p>
              <p className="text-emerald-700 text-lg leading-relaxed mb-6">
                Our packaging process is carried out in our secure premises and is designed to comply fully with Royal Mail's handling requirements for high-value items under their Special Delivery service.
              </p>
              <div className="bg-emerald-50 rounded-xl p-5 border border-emerald-100">
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-amber-500 mt-0.5 shrink-0" />
                  <p className="text-emerald-700 text-sm leading-relaxed">
                    <strong>Tip:</strong> When your parcel arrives, please inspect the outer packaging before signing. If you notice any signs of tampering or damage, please note this on the delivery receipt and contact us immediately.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Delivery Cost */}
      <section className="py-20 bg-emerald-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <h2 className="text-4xl font-bold text-emerald-900 mb-4">Delivery Charges</h2>
            <p className="text-emerald-700 text-lg max-w-2xl mx-auto">We keep our delivery costs transparent and fair.</p>
          </div>
          <div className="max-w-2xl mx-auto">
            <div className="bg-white rounded-2xl shadow-md border border-emerald-100 overflow-hidden">
              <div className="bg-emerald-900 text-white px-6 py-4">
                <p className="font-semibold">Royal Mail Special Delivery Guaranteed®</p>
              </div>
              <div className="divide-y divide-emerald-50">
                {[
                  { label: 'Standard orders (up to £750 value)', charge: 'Charged at checkout' },
                  { label: 'Orders over £750', charge: 'Additional insurance included' },
                  { label: 'Free delivery threshold', charge: 'Check product listing' },
                ].map((row, i) => (
                  <div key={i} className="flex justify-between items-center px-6 py-4">
                    <span className="text-emerald-700 text-sm">{row.label}</span>
                    <span className="font-semibold text-emerald-900 text-sm">{row.charge}</span>
                  </div>
                ))}
              </div>
              <div className="bg-amber-50 px-6 py-4 border-t border-amber-100">
                <p className="text-amber-800 text-sm flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                  Exact delivery charges are shown at checkout before you complete your order.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQs */}
      <section className="py-20 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <h2 className="text-4xl font-bold text-emerald-900 mb-4">Frequently Asked Questions</h2>
          </div>
          <div className="space-y-4">
            {faqs.map((faq, i) => (
              <div key={i} className="bg-white rounded-2xl border border-emerald-100 shadow-sm overflow-hidden">
                <div className="px-6 py-5">
                  <h3 className="text-base font-bold text-emerald-900 mb-2">{faq.q}</h3>
                  <p className="text-emerald-600 text-sm leading-relaxed">{faq.a}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact */}
      <section className="py-20 bg-emerald-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-emerald-900 mb-4">Delivery Questions?</h2>
          <p className="text-emerald-700 text-lg mb-8">
            If you have any concerns about your delivery or need to report an issue, our team is here to help.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/contact"
              className="inline-flex items-center justify-center gap-2 bg-emerald-900 hover:bg-emerald-800 text-white font-bold px-6 py-3 rounded-xl transition-colors"
            >
              <Mail className="w-5 h-5" />
              Contact Us
            </Link>
            <a
              href="mailto:accounts@titanforgemetals.co.uk"
              className="inline-flex items-center justify-center gap-2 border-2 border-emerald-200 hover:border-emerald-300 text-emerald-700 font-bold px-6 py-3 rounded-xl transition-colors"
            >
              <Mail className="w-5 h-5" />
              accounts@titanforgemetals.co.uk
            </a>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section
        className="py-24 text-white"
        style={{ background: 'linear-gradient(135deg, #0D5C3D 0%, #083928 50%, #020D09 100%)' }}
      >
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <Truck className="w-12 h-12 text-amber-400 mx-auto mb-6" />
          <h2 className="text-4xl font-bold mb-4">Shop with Confidence</h2>
          <p className="text-emerald-200 text-xl mb-8">
            Every Titan Forge Metals order is packed securely and shipped with full tracking and insurance. Your metals arrive safely — guaranteed.
          </p>
          <Link
            href="/products"
            className="inline-flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-400 text-emerald-900 font-bold px-8 py-4 rounded-xl transition-colors text-lg"
          >
            Browse Products <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>
    </MainLayout>
  );
}
