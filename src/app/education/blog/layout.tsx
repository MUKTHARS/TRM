import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: "Gold & Precious Metals News & Blog | BRM Metals",
  description: "Stay informed with the latest gold market news, precious metals insights and investment guides from BRM Metals experts.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
