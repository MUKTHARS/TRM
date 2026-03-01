import { NextResponse } from 'next/server';

// Server-side in-memory cache (persists between requests, resets on server restart)
let cache: { data: NewsArticle[]; timestamp: number } | null = null;
const CACHE_DURATION = 15 * 60 * 1000; // 15 minutes

interface NewsArticle {
  title: string;
  excerpt: string;
  url: string;
  date: string;
  isoDate: string;
  category: string;
  source: string;
  thumbnail: string | null;
}

const RSS_URL = 'https://www.kitco.com/rss/news.rss';

export async function GET() {
  // Serve from cache if still fresh
  if (cache && Date.now() - cache.timestamp < CACHE_DURATION) {
    return NextResponse.json(
      { articles: cache.data, cached: true, nextRefresh: new Date(cache.timestamp + CACHE_DURATION).toISOString() },
      { headers: { 'Cache-Control': 'public, max-age=900' } }
    );
  }

  try {
    const res = await fetch(
      `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(RSS_URL)}&count=15`,
      { signal: AbortSignal.timeout(8000) }
    );

    if (!res.ok) throw new Error(`rss2json error: ${res.status}`);

    const feed = await res.json();
    if (feed.status !== 'ok') throw new Error('Feed returned non-ok status');

    const articles: NewsArticle[] = feed.items.map((item: any) => ({
      title: item.title?.trim() || 'Untitled',
      excerpt: stripHtml(item.description || item.content || '').slice(0, 220).trim() + '…',
      url: item.link,
      date: formatDate(item.pubDate),
      isoDate: item.pubDate,
      category: item.categories?.[0] || 'Market News',
      source: 'Kitco News',
      thumbnail: item.thumbnail || item.enclosure?.link || null,
    }));

    cache = { data: articles, timestamp: Date.now() };

    return NextResponse.json(
      { articles, cached: false, nextRefresh: new Date(Date.now() + CACHE_DURATION).toISOString() },
      { headers: { 'Cache-Control': 'public, max-age=900' } }
    );
  } catch (err) {
    console.error('[/api/news] fetch failed:', err);

    // If we have stale cache, return it with a warning rather than crashing
    if (cache) {
      return NextResponse.json(
        { articles: cache.data, cached: true, stale: true, nextRefresh: new Date(Date.now() + 60_000).toISOString() },
        { status: 200 }
      );
    }

    return NextResponse.json({ articles: fallbackArticles(), cached: false }, { status: 200 });
  }
}

function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}

function formatDate(dateStr: string): string {
  try {
    return new Date(dateStr).toLocaleDateString('en-GB', {
      day: 'numeric', month: 'long', year: 'numeric',
    });
  } catch {
    return 'Recent';
  }
}

function fallbackArticles(): NewsArticle[] {
  const today = formatDate(new Date().toISOString());
  return [
    {
      title: 'Gold Prices React to Federal Reserve Policy Signals',
      excerpt: 'Gold prices fluctuate as markets digest the latest signals from central banks regarding interest rate decisions and inflation outlook.',
      url: 'https://www.kitco.com/news/',
      date: today,
      isoDate: new Date().toISOString(),
      category: 'Market Update',
      source: 'Market Analysis',
      thumbnail: null,
    },
    {
      title: 'Silver Demand Rises Amid Industrial Growth',
      excerpt: 'Industrial demand for silver continues to drive prices as solar panel and electronics manufacturing expands globally.',
      url: 'https://www.kitco.com/news/',
      date: today,
      isoDate: new Date().toISOString(),
      category: 'Industry News',
      source: 'Market Analysis',
      thumbnail: null,
    },
  ];
}
