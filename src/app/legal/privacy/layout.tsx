import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: "Privacy Policy | Titan Forge Metals",
  description: "Titan Forge Metals privacy policy. How we collect, use and protect your personal data in accordance with UK GDPR.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
