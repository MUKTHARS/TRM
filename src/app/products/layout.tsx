import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: "Buy Gold & Silver Bullion | Titan Forge Metals London",
  description: "Shop our range of gold and silver bullion coins, bars and collectibles at Titan Forge Metals. Competitive prices, secure delivery and expert advice.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
