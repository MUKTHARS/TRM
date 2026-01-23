import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Scrap Services | BRM Metals',
  description: 'Buy and process precious metals scrap at BRM Metals.',
};

export default function ScrapServicesPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold text-emerald-900 mb-6">Scrap Services</h1>
      {/* Content will be added here */}
    </div>
  );
}