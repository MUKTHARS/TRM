import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Buy Bullion | BRM Metals',
  description: 'Buy gold and silver bullion from BRM Metals.',
};

export default function BuyBullionPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold text-emerald-900 mb-6">Buy Bullion</h1>
      {/* Content will be added here */}
    </div>
  );
}