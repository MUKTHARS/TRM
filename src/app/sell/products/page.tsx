import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Buy Precious Metals | Titan Forge Metals',
  description: 'Buy gold, silver, and other precious metals from Titan Forge Metals.',
};

export default function ProductsPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold text-emerald-900 mb-6">Buy Precious Metals</h1>
      {/* Content will be added here */}
    </div>
  );
}