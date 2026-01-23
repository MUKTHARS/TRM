import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Sell Watches | BRM Metals',
  description: 'Sell your luxury and gold watches for the best prices.',
};

export default function SellWatchesPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold text-emerald-900 mb-6">Sell Watches</h1>
      {/* Content will be added here */}
    </div>
  );
}