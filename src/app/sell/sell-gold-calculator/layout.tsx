import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: "Gold Calculator - Get Instant Gold Price | Titan Forge Metals",
  description: "Use our free gold price calculator to find out how much your gold is worth today. Instant valuations for gold jewellery, coins and bars based on live gold prices.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
