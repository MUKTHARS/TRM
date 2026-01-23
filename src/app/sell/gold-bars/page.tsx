import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Sell Gold Bars | BRM Metals',
  description: 'Sell your gold bars of all sizes from 1g to 1000g. Get competitive prices.',
};

export default function SellGoldBarsPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold text-emerald-900 mb-6">Sell Gold Bars</h1>
      {/* Content will be added here */}
    </div>
  );
}