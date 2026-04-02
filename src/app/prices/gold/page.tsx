import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Live Gold Price Today in GBP | Titan Forge Metals',
  description: 'Track the live gold price in GBP per gram, troy ounce and kilogram. Updated in real-time from London gold market. Titan Forge Metals.',
};

export default function GoldPriceChartsPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold text-emerald-900 mb-6">Gold Price Charts</h1>
      {/* Content will be added here */}
    </div>
  );
}
