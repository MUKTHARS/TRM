import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
    return {
        rules: [
            {
                userAgent: '*',
                allow: '/',
                disallow: [
                    '/dashboard/',
                    '/account/',
                    '/auth/',
                    '/checkout/',
                    '/unauthorized',
                    '/api/',
                ],
            },
        ],
        sitemap: 'https://titanforgemetals.co.uk/sitemap.xml',
    };
}
