import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Sell Dental Gold | BRM Metals',
  description: 'Sell your dental gold crowns, bridges, and other dental scrap.',
};

export default function SellDentalGoldPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold text-emerald-900 mb-6">Sell Dental Gold</h1>
      {/* Content will be added here */}
    </div>
  );
}