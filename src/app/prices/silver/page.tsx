import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Live Silver Price Today in GBP | Titan Forge Metals',
  description: 'Track the live silver price in GBP per gram, troy ounce and kilogram. Real-time silver spot prices from Titan Forge Metals, London.',
};

export default function SilverPriceChartsPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold text-emerald-900 mb-6">Silver Price Charts</h1>
      {/* Content will be added here */}
    </div>
  );
}
