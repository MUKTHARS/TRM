import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: "Privacy Policy | BRM Metals",
  description: "BRM Metals privacy policy. How we collect, use and protect your personal data in accordance with UK GDPR.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
