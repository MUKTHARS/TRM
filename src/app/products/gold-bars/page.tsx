import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Buy Gold Bars | BRM Metals',
  description: 'Buy gold bars of all sizes from BRM Metals.',
};

export default function BuyGoldBarsPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold text-emerald-900 mb-6">Buy Gold Bars</h1>
      {/* Content will be added here */}
    </div>
  );
}