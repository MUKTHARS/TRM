import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: "Terms & Conditions | BRM Metals",
  description: "Read the terms and conditions for using BRM Metals services including buying, selling and storage of precious metals.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
