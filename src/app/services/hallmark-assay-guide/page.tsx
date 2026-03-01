import React from 'react';
import Link from 'next/link';
import { Award, Shield, CheckCircle, Info, BookOpen, ArrowRight, Star } from 'lucide-react';
import MainLayout from '@/components/layout/main-layout';

export const metadata = {
  title: 'Hallmark & Assay Guide | BRM Metals',
  description: 'Learn how to read UK hallmarks, understand assay offices, and verify the authenticity and fineness of precious metals.',
};

const assayOffices = [
  { city: 'London', mark: 'Leopard\'s Head', established: '1300', symbol: '🐆' },
  { city: 'Birmingham', mark: 'Anchor', established: '1773', symbol: '⚓' },
  { city: 'Edinburgh', mark: 'Castle', established: '1457', symbol: '🏰' },
  { city: 'Sheffield', mark: 'Rose', established: '1773', symbol: '🌹' },
];

const goldFineness = [
  { mark: '999', carats: '24ct', purity: '99.9%', colour: 'bg-amber-400', description: 'Pure gold — investment bars & coins' },
  { mark: '916', carats: '22ct', purity: '91.6%', colour: 'bg-amber-500', description: 'Sovereign-grade gold, jewellery' },
  { mark: '750', carats: '18ct', purity: '75.0%', colour: 'bg-amber-600', description: 'Premium jewellery standard' },
  { mark: '585', carats: '14ct', purity: '58.5%', colour: 'bg-amber-700', description: 'Popular jewellery grade' },
  { mark: '375', carats: '9ct', purity: '37.5%', colour: 'bg-amber-800', description: 'Most common UK jewellery' },
];

const silverFineness = [
  { mark: '999', label: 'Fine Silver', purity: '99.9%', description: 'Investment grade silver bars & coins' },
  { mark: '925', label: 'Sterling Silver', purity: '92.5%', description: 'Standard hallmarked silver in the UK' },
  { mark: '800', label: 'Continental Silver', purity: '80.0%', description: 'Common in continental European pieces' },
];

const platinumFineness = [
  { mark: '999', label: 'Fine Platinum', purity: '99.9%', description: 'Investment bars' },
  { mark: '950', label: 'Jewellery Platinum', purity: '95.0%', description: 'Premium jewellery standard' },
  { mark: '900', label: 'Standard Platinum', purity: '90.0%', description: 'Coins and some jewellery' },
  { mark: '850', label: 'Lower Grade', purity: '85.0%', description: 'Older or imported pieces' },
];

const hallmarkComponents = [
  {
    title: "Sponsor's Mark",
    description: "Identifies the maker or importer — a unique combination of letters in a shield. Required on all hallmarked items.",
    icon: '🏭',
  },
  {
    title: 'Metal & Fineness Mark',
    description: "Shows the metal type and purity. For example, a shield with '750' inside a hexagon indicates 18ct gold.",
    icon: '⚖️',
  },
  {
    title: 'Assay Office Mark',
    description: "Shows which of the four UK Assay Offices tested and verified the item (London, Birmingham, Edinburgh or Sheffield).",
    icon: '🔬',
  },
  {
    title: 'Optional Date Letter',
    description: "A letter indicating the year of hallmarking. Useful for dating antique and vintage pieces. Not mandatory since 1999.",
    icon: '📅',
  },
  {
    title: 'Optional Traditional Marks',
    description: "Older items may carry additional marks such as the crown (gold) or lion passant (sterling silver), still recognised today.",
    icon: '👑',
  },
];

export default function HallmarkAssayGuidePage() {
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
              <Award className="w-8 h-8 text-amber-400" />
              <span className="text-amber-300 font-semibold uppercase tracking-wider text-sm">Official UK Standard</span>
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-6">
              Hallmark &amp; Assay Guide
            </h1>
            <p className="text-xl text-emerald-100 leading-relaxed mb-8">
              Everything you need to know about UK hallmarking — how to read marks, understand purity, and verify the authenticity of your precious metals.
            </p>
            <Link
              href="/sell/request"
              className="inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-400 text-emerald-900 font-bold px-6 py-3 rounded-xl transition-colors"
            >
              Sell Your Metals <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* What is a Hallmark */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-4xl font-bold text-emerald-900 mb-6">What is a Hallmark?</h2>
              <p className="text-emerald-700 text-lg leading-relaxed mb-4">
                A hallmark is an official series of marks stamped onto precious metal articles by an independent Assay Office. In the UK, hallmarking has been a legal requirement since 1300 — making it one of the oldest forms of consumer protection in the world.
              </p>
              <p className="text-emerald-700 text-lg leading-relaxed mb-4">
                The hallmark guarantees that the metal has been independently tested and confirmed to meet the stated standard of fineness (purity). Items sold as gold, silver, platinum or palladium in the UK <strong>must</strong> be hallmarked if they exceed the minimum weight threshold.
              </p>
              <p className="text-emerald-700 text-lg leading-relaxed">
                At BRM Metals, we inspect hallmarks on every item we buy. Understanding your hallmarks helps you know exactly what you own and what it is worth.
              </p>
            </div>
            <div className="bg-emerald-50 rounded-2xl p-8 border border-emerald-100">
              <h3 className="text-xl font-bold text-emerald-900 mb-6 flex items-center gap-2">
                <Info className="w-5 h-5 text-amber-500" />
                UK Minimum Weight for Hallmarking
              </h3>
              <div className="space-y-4">
                {[
                  { metal: 'Gold', weight: '1 gram' },
                  { metal: 'Silver', weight: '7.78 grams (half troy ounce)' },
                  { metal: 'Platinum', weight: '0.5 grams' },
                  { metal: 'Palladium', weight: '1 gram' },
                ].map(row => (
                  <div key={row.metal} className="flex justify-between items-center py-3 border-b border-emerald-100 last:border-0">
                    <span className="font-semibold text-emerald-900">{row.metal}</span>
                    <span className="text-emerald-600 text-sm">{row.weight}</span>
                  </div>
                ))}
              </div>
              <p className="mt-4 text-xs text-emerald-500">Items below these weights are exempt but may still be hallmarked voluntarily.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Hallmark Components */}
      <section className="py-20 bg-gradient-to-b from-emerald-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <h2 className="text-4xl font-bold text-emerald-900 mb-4">The Five Hallmark Components</h2>
            <p className="text-emerald-700 text-lg max-w-2xl mx-auto">A UK hallmark is made up of up to five individual marks, each providing specific information about the item.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {hallmarkComponents.map((c, i) => (
              <div key={i} className="bg-white rounded-2xl p-6 shadow-md border border-emerald-100 hover:shadow-lg transition-shadow">
                <div className="text-3xl mb-4">{c.icon}</div>
                <h3 className="text-lg font-bold text-emerald-900 mb-2">{c.title}</h3>
                <p className="text-emerald-600 text-sm leading-relaxed">{c.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* UK Assay Offices */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <h2 className="text-4xl font-bold text-emerald-900 mb-4">The Four UK Assay Offices</h2>
            <p className="text-emerald-700 text-lg max-w-2xl mx-auto">Only these four offices are authorised to hallmark precious metals in the United Kingdom.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {assayOffices.map(office => (
              <div key={office.city} className="bg-emerald-900 text-white rounded-2xl p-6 text-center hover:bg-emerald-800 transition-colors">
                <div className="text-4xl mb-3">{office.symbol}</div>
                <h3 className="text-xl font-bold mb-1">{office.city}</h3>
                <p className="text-amber-300 font-semibold text-sm mb-2">{office.mark}</p>
                <p className="text-emerald-300 text-xs">Est. {office.established}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Fineness Tables */}
      <section className="py-20 bg-gradient-to-b from-emerald-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <h2 className="text-4xl font-bold text-emerald-900 mb-4">Fineness (Purity) Standards</h2>
            <p className="text-emerald-700 text-lg max-w-2xl mx-auto">The fineness mark tells you exactly how pure your metal is. Higher numbers mean higher purity.</p>
          </div>

          {/* Gold */}
          <div className="mb-12">
            <h3 className="text-2xl font-bold text-emerald-900 mb-6 flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-amber-400 inline-block" />
              Gold Fineness
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full bg-white rounded-2xl shadow-md border border-emerald-100 overflow-hidden">
                <thead className="bg-emerald-900 text-white">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold">Fineness Mark</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold">Carats</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold">Purity</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold">Typical Use</th>
                  </tr>
                </thead>
                <tbody>
                  {goldFineness.map((row, i) => (
                    <tr key={row.mark} className={i % 2 === 0 ? 'bg-white' : 'bg-emerald-50/40'}>
                      <td className="px-6 py-4 font-bold text-emerald-900">
                        <span className="inline-flex items-center gap-2">
                          <span className={`w-3 h-3 rounded-full ${row.colour}`} />
                          {row.mark}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-emerald-700 font-semibold">{row.carats}</td>
                      <td className="px-6 py-4 text-emerald-700">{row.purity}</td>
                      <td className="px-6 py-4 text-emerald-600 text-sm">{row.description}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Silver */}
          <div className="mb-12">
            <h3 className="text-2xl font-bold text-emerald-900 mb-6 flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-gray-300 inline-block" />
              Silver Fineness
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full bg-white rounded-2xl shadow-md border border-emerald-100 overflow-hidden">
                <thead className="bg-emerald-900 text-white">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold">Fineness Mark</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold">Grade</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold">Purity</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold">Description</th>
                  </tr>
                </thead>
                <tbody>
                  {silverFineness.map((row, i) => (
                    <tr key={row.mark} className={i % 2 === 0 ? 'bg-white' : 'bg-emerald-50/40'}>
                      <td className="px-6 py-4 font-bold text-emerald-900">{row.mark}</td>
                      <td className="px-6 py-4 text-emerald-700 font-semibold">{row.label}</td>
                      <td className="px-6 py-4 text-emerald-700">{row.purity}</td>
                      <td className="px-6 py-4 text-emerald-600 text-sm">{row.description}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Platinum */}
          <div>
            <h3 className="text-2xl font-bold text-emerald-900 mb-6 flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-slate-400 inline-block" />
              Platinum Fineness
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full bg-white rounded-2xl shadow-md border border-emerald-100 overflow-hidden">
                <thead className="bg-emerald-900 text-white">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold">Fineness Mark</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold">Grade</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold">Purity</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold">Description</th>
                  </tr>
                </thead>
                <tbody>
                  {platinumFineness.map((row, i) => (
                    <tr key={row.mark} className={i % 2 === 0 ? 'bg-white' : 'bg-emerald-50/40'}>
                      <td className="px-6 py-4 font-bold text-emerald-900">{row.mark}</td>
                      <td className="px-6 py-4 text-emerald-700 font-semibold">{row.label}</td>
                      <td className="px-6 py-4 text-emerald-700">{row.purity}</td>
                      <td className="px-6 py-4 text-emerald-600 text-sm">{row.description}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* How BRM Uses Hallmarks */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div className="bg-emerald-900 rounded-2xl p-10 text-white">
              <h3 className="text-2xl font-bold mb-6 flex items-center gap-3">
                <Shield className="w-7 h-7 text-amber-400" />
                How BRM Metals Uses Hallmarks
              </h3>
              <div className="space-y-5">
                {[
                  'Every item received is visually inspected for hallmarks before valuation.',
                  'We cross-reference hallmarks with XRF (X-ray fluorescence) testing to verify purity.',
                  "Items without a hallmark are still accepted — we test them independently and quote based on actual metal content.",
                  'Hallmarked items with clear, legible marks typically receive faster turnaround.',
                  'We follow UK Hallmarking Act 1973 and all subsequent amendments in our purchasing process.',
                ].map((point, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-amber-400 mt-0.5 shrink-0" />
                    <p className="text-emerald-100 text-sm leading-relaxed">{point}</p>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <h2 className="text-4xl font-bold text-emerald-900 mb-6">No Hallmark? No Problem.</h2>
              <p className="text-emerald-700 text-lg leading-relaxed mb-4">
                Not all precious metal items carry a hallmark — particularly older antique pieces, items made before hallmarking was required, or metals from overseas that follow different standards.
              </p>
              <p className="text-emerald-700 text-lg leading-relaxed mb-6">
                BRM Metals uses professional XRF analysis and acid testing to independently verify the metal content of any item, with or without a hallmark. You will always receive a fair offer based on the actual precious metal content.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link
                  href="/sell/request"
                  className="inline-flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-400 text-emerald-900 font-bold px-6 py-3 rounded-xl transition-colors"
                >
                  Get a Quote <ArrowRight className="w-5 h-5" />
                </Link>
                <Link
                  href="/contact"
                  className="inline-flex items-center justify-center gap-2 border-2 border-emerald-200 hover:border-emerald-300 text-emerald-700 font-bold px-6 py-3 rounded-xl transition-colors"
                >
                  Ask a Question
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Tips */}
      <section className="py-20 bg-emerald-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-emerald-900 mb-4">Tips for Reading Your Hallmark</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { tip: 'Use a magnifying loupe (10×) — hallmarks are tiny and easy to misread with the naked eye.', icon: '🔍' },
              { tip: 'Look for marks in less-worn areas — clasps, inner rings, back of pendants, or inside bangles.', icon: '📍' },
              { tip: "A stamped number alone (like '925') is not a UK hallmark — a full UK hallmark includes the Assay Office mark.", icon: '⚠️' },
              { tip: 'Date letters follow a cycle. The style of the shield and letter can identify the decade of manufacture.', icon: '📆' },
              { tip: "Counterfeit marks exist — if in doubt, contact a UK Assay Office or bring your item to us for professional testing.", icon: '🛡️' },
              { tip: 'Scrap metal and broken jewellery still carries a hallmark. Never discard items without checking.', icon: '♻️' },
            ].map((item, i) => (
              <div key={i} className="bg-white rounded-2xl p-6 shadow-sm border border-emerald-100">
                <div className="text-2xl mb-3">{item.icon}</div>
                <p className="text-emerald-700 text-sm leading-relaxed">{item.tip}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section
        className="py-24 text-white"
        style={{ background: 'linear-gradient(135deg, #0D5C3D 0%, #083928 50%, #020D09 100%)' }}
      >
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <BookOpen className="w-12 h-12 text-amber-400 mx-auto mb-6" />
          <h2 className="text-4xl font-bold mb-4">Ready to Sell Your Precious Metals?</h2>
          <p className="text-emerald-200 text-xl mb-8">
            Whether your items are hallmarked or not, BRM Metals provides professional testing and fair valuations every time.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/sell/request"
              className="inline-flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-400 text-emerald-900 font-bold px-8 py-4 rounded-xl transition-colors text-lg"
            >
              Start Selling <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center justify-center gap-2 border-2 border-amber-400/50 hover:border-amber-400 text-white font-bold px-8 py-4 rounded-xl transition-colors text-lg"
            >
              Contact Our Experts
            </Link>
          </div>
        </div>
      </section>
    </MainLayout>
  );
}
