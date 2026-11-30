import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
    const baseUrl = 'https://prstuvw.xyz';

    return {
        rules: [
            {
                userAgent: '*',
                allow: [
                    '/',
                    '/api/badge/',
                    '/api/v1/valuate',
                    '/api/comps',
                    '/api/suggest',
                    '/api/bulk',
                    '/api/valuate',
                    '/llms.txt',
                    '/llms-full.txt',
                ],
                disallow: [
                    '/api/admin/',
                    '/api/auth/',
                    '/api/newsletter/',
                    '/api/watchlist/',
                    '/api/ads/',
                    '/api/support',
                ],
            },
            {
                userAgent: 'Googlebot',
                allow: [
                    '/',
                    '/api/badge/',
                    '/api/v1/valuate',
                    '/api/comps',
                    '/api/suggest',
                    '/api/bulk',
                    '/api/valuate',
                    '/llms.txt',
                    '/llms-full.txt',
                ],
                disallow: [
                    '/api/admin/',
                    '/api/auth/',
                    '/api/newsletter/',
                    '/api/watchlist/',
                    '/api/ads/',
                    '/api/support',
                ],
            },
            {
                userAgent: ['AhrefsBot', 'SemrushBot', 'DotBot', 'MJ12bot', 'rogerbot', 'bingbot'],
                allow: ['/', '/api/badge/', '/api/v1/valuate', '/api/comps'],
                disallow: ['/api/admin/', '/api/auth/', '/api/newsletter/', '/api/watchlist/', '/api/ads/', '/api/support'],
            },
            {
                userAgent: [
                    'GPTBot',
                    'OAI-SearchBot',
                    'ChatGPT-User',
                    'PerplexityBot',
                    'ClaudeBot',
                    'Claude-Web',
                    'Applebot',
                    'CCBot',
                    'Google-Extended',
                    'cohere-ai',
                    'Meta-ExternalAgent',
                ],
                allow: ['/', '/api/badge/', '/api/v1/valuate', '/api/comps', '/llms.txt', '/llms-full.txt'],
                disallow: ['/api/admin/', '/api/auth/', '/api/newsletter/', '/api/watchlist/', '/api/ads/', '/api/support'],
            },
        ],
        sitemap: `${baseUrl}/sitemap.xml`,
    };
}
