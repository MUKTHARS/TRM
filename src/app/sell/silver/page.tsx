import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Sell Silver | BRM Metals',
  description: 'Sell your silver coins, bars, and jewellery for competitive prices.',
};

export default function SellSilverPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold text-emerald-900 mb-6">Sell Silver</h1>
      {/* Content will be added here */}
    </div>
  );
}