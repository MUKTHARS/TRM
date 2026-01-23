import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Gold Price Charts | BRM Metals',
  description: 'Live gold price charts and historical data from BRM Metals.',
};

export default function GoldPriceChartsPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold text-emerald-900 mb-6">Gold Price Charts</h1>
      {/* Content will be added here */}
    </div>
  );
}