import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: "Gold & Precious Metals News & Blog | Titan Forge Metals",
  description: "Stay informed with the latest gold market news, precious metals insights and investment guides from Titan Forge Metals experts.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
