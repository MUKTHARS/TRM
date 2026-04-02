import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Gold & Silver Prices | Titan Forge Metals',
  description: 'Current gold and silver prices from Titan Forge Metals.',
};

export default function PricesPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold text-emerald-900 mb-6">Gold & Silver Prices</h1>
      {/* Content will be added here */}
    </div>
  );
}