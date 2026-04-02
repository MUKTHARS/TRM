import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: "Gold & Precious Metal Refining Services | Titan Forge Metals",
  description: "Professional gold and precious metal refining services at Titan Forge Metals. Accurate assaying, fast turnaround and competitive returns for businesses and individuals.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
