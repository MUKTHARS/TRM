import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: "Scrap Gold Buying Service | Titan Forge Metals London",
  description: "Sell your scrap gold, broken jewellery and dental gold to Titan Forge Metals. We pay top prices based on live gold rates with instant payment.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
