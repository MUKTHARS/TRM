import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: "FAQs | Titan Forge Metals - Gold & Precious Metals Questions Answered",
  description: "Answers to frequently asked questions about buying and selling gold, silver and platinum at Titan Forge Metals, London.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
