import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: "Contact Titan Forge Metals | Visit Us in Hatton Garden, London",
  description: "Get in touch with Titan Forge Metals. Visit our Hatton Garden store, call us or send a message. We offer expert advice on buying and selling gold and precious metals.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
