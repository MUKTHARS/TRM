import { MetadataRoute } from 'next';

const BASE_URL = 'https://brmmetals.co.uk';

export default function sitemap(): MetadataRoute.Sitemap {
    const now = new Date();

    // Static public pages with priorities
    const routes: { url: string; changeFrequency: 'always' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly' | 'never'; priority: number }[] = [
        // Core pages
        { url: '/',                             changeFrequency: 'daily',   priority: 1.0 },
        { url: '/about',                        changeFrequency: 'monthly', priority: 0.8 },
        { url: '/contact',                      changeFrequency: 'monthly', priority: 0.8 },
        { url: '/faq',                          changeFrequency: 'monthly', priority: 0.7 },
        { url: '/partnerships',                 changeFrequency: 'monthly', priority: 0.6 },
        { url: '/press',                        changeFrequency: 'monthly', priority: 0.5 },

        // Sell pages
        { url: '/sell',                         changeFrequency: 'daily',   priority: 0.9 },
        { url: '/sell/sell-gold-calculator',    changeFrequency: 'daily',   priority: 0.9 },
        { url: '/sell/gold',                    changeFrequency: 'weekly',  priority: 0.8 },
        { url: '/sell/gold-jewellery',          changeFrequency: 'weekly',  priority: 0.8 },
        { url: '/sell/gold-bars',               changeFrequency: 'weekly',  priority: 0.8 },
        { url: '/sell/gold-coins',              changeFrequency: 'weekly',  priority: 0.8 },
        { url: '/sell/silver',                  changeFrequency: 'weekly',  priority: 0.7 },
        { url: '/sell/dental-gold',             changeFrequency: 'weekly',  priority: 0.7 },
        { url: '/sell/watches',                 changeFrequency: 'weekly',  priority: 0.7 },
        { url: '/sell/gold-calculator',         changeFrequency: 'daily',   priority: 0.8 },
        { url: '/sell/process',                 changeFrequency: 'monthly', priority: 0.6 },
        { url: '/sell/products',                changeFrequency: 'weekly',  priority: 0.7 },
        { url: '/sell/request',                 changeFrequency: 'monthly', priority: 0.6 },

        // Products pages
        { url: '/products',                     changeFrequency: 'daily',   priority: 0.9 },
        { url: '/products/bullion',             changeFrequency: 'daily',   priority: 0.8 },
        { url: '/products/gold-bars',           changeFrequency: 'daily',   priority: 0.8 },
        { url: '/products/gold-sovereigns',     changeFrequency: 'daily',   priority: 0.8 },
        { url: '/products/gold-britannias',     changeFrequency: 'daily',   priority: 0.8 },
        { url: '/products/gold-krugerrands',    changeFrequency: 'daily',   priority: 0.8 },
        { url: '/products/gold-royal-mint-collection', changeFrequency: 'daily', priority: 0.7 },
        { url: '/products/jewellery',           changeFrequency: 'daily',   priority: 0.7 },

        // Prices pages
        { url: '/prices',                       changeFrequency: 'hourly',  priority: 0.9 },
        { url: '/prices/gold',                  changeFrequency: 'hourly',  priority: 0.9 },
        { url: '/prices/silver',                changeFrequency: 'hourly',  priority: 0.8 },
        { url: '/pricing',                      changeFrequency: 'hourly',  priority: 0.8 },
        { url: '/pricing/charts',               changeFrequency: 'hourly',  priority: 0.7 },
        { url: '/pricing/alerts',               changeFrequency: 'monthly', priority: 0.6 },
        { url: '/calculator',                   changeFrequency: 'daily',   priority: 0.8 },
        { url: '/inventory',                    changeFrequency: 'daily',   priority: 0.7 },

        // Services pages
        { url: '/services/buying-scrap',        changeFrequency: 'monthly', priority: 0.7 },
        { url: '/services/consultation',        changeFrequency: 'monthly', priority: 0.7 },
        { url: '/services/delivery',            changeFrequency: 'monthly', priority: 0.6 },
        { url: '/services/exchange',            changeFrequency: 'monthly', priority: 0.7 },
        { url: '/services/hallmark-assay-guide', changeFrequency: 'monthly', priority: 0.6 },
        { url: '/services/refining',            changeFrequency: 'monthly', priority: 0.7 },
        { url: '/services/refining/quote',      changeFrequency: 'monthly', priority: 0.6 },
        { url: '/services/scrap',               changeFrequency: 'monthly', priority: 0.7 },
        { url: '/services/selling-bars',        changeFrequency: 'monthly', priority: 0.7 },
        { url: '/services/storage',             changeFrequency: 'monthly', priority: 0.6 },

        // Education pages
        { url: '/education/blog',               changeFrequency: 'weekly',  priority: 0.7 },
        { url: '/education/news',               changeFrequency: 'daily',   priority: 0.7 },
        { url: '/education/analysis',           changeFrequency: 'weekly',  priority: 0.6 },
        { url: '/education/investment-guide',   changeFrequency: 'monthly', priority: 0.6 },

        // Legal pages
        { url: '/legal/terms',                  changeFrequency: 'yearly',  priority: 0.4 },
        { url: '/legal/terms/purchase',         changeFrequency: 'yearly',  priority: 0.4 },
        { url: '/legal/terms/sell',             changeFrequency: 'yearly',  priority: 0.4 },
        { url: '/legal/privacy',                changeFrequency: 'yearly',  priority: 0.4 },
        { url: '/legal/cookies',                changeFrequency: 'yearly',  priority: 0.3 },
        { url: '/legal/refunds',                changeFrequency: 'yearly',  priority: 0.4 },
        { url: '/legal/shipping',               changeFrequency: 'yearly',  priority: 0.4 },
    ];

    return routes.map(({ url, changeFrequency, priority }) => ({
        url: `${BASE_URL}${url}`,
        lastModified: now,
        changeFrequency,
        priority,
    }));
}
