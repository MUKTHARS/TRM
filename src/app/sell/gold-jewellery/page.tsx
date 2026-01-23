import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Sell Gold Jewellery | BRM Metals',
  description: 'Sell your gold jewellery including necklaces, rings, bracelets, and earrings.',
};

export default function SellGoldJewelleryPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold text-emerald-900 mb-6">Sell Gold Jewellery</h1>
      {/* Content will be added here */}
    </div>
  );
}