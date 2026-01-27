import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Buy Jewellery | BRM Metals',
  description: 'Buy fine jewellery from BRM Metals.',
};

export default function BuyJewelleryPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold text-emerald-900 mb-6">Buy Jewellery</h1>
      {/* Content will be added here */}
    </div>
  );
}