import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Silver Price Charts | BRM Metals',
  description: 'Live silver price charts and historical data from BRM Metals.',
};

export default function SilverPriceChartsPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold text-emerald-900 mb-6">Silver Price Charts</h1>
      {/* Content will be added here */}
    </div>
  );
}