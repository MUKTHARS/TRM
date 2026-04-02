import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: "About Titan Forge Metals | London's Trusted Precious Metals Dealer",
  description: "Learn about Titan Forge Metals, London's trusted gold and precious metals dealer based in Hatton Garden. Expert valuations, transparent pricing and decades of experience.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
