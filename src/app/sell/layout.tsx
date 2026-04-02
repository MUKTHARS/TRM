import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: "Sell Your Gold & Precious Metals | Titan Forge Metals London",
  description: "Get the best price for your gold, silver, platinum and jewellery. Free valuations, instant payment and transparent pricing at Titan Forge Metals, Hatton Garden.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            "itemListElement": [
              {
                "@type": "ListItem",
                "position": 1,
                "name": "Home",
                "item": "https://titanforgemetals.co.uk"
              },
              {
                "@type": "ListItem",
                "position": 2,
                "name": "Sell Precious Metals",
                "item": "https://titanforgemetals.co.uk/sell"
              }
            ]
          })
        }}
      />
    </>
  );
}
