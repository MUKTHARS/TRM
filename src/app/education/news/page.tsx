'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { ArrowRight, Newspaper, Calendar, TrendingUp, Clock, Globe, RefreshCw, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import MainLayout from '@/components/layout/main-layout';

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

const REFRESH_INTERVAL = 15 * 60 * 1000; // 15 minutes

export default function NewsPage() {
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const fetchNews = useCallback(async (manual = false) => {
    if (manual) setRefreshing(true);
    try {
      const res = await fetch('/api/news');
      const data = await res.json();
      if (data.articles?.length) {
        setArticles(data.articles);
        setLastUpdated(new Date());
      }
    } catch (err) {
      console.error('Failed to fetch news:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchNews();
    const timer = setInterval(() => fetchNews(), REFRESH_INTERVAL);
    return () => clearInterval(timer);
  }, [fetchNews]);

  const featured = articles[0] ?? null;
  const rest = articles.slice(1, 7);

  return (
    <MainLayout>
      {/* Hero */}
      <section
        className="relative text-white overflow-hidden min-h-[55vh] flex items-center"
        style={{
          background: `
            linear-gradient(135deg, #0D5C3D 0%, #0A4A32 20%, #083928 40%, #06281E 60%, #041814 80%, #020D09 100%),
            radial-gradient(ellipse at top right, rgba(212, 175, 55, 0.25) 0%, transparent 50%),
            radial-gradient(ellipse at bottom left, rgba(212, 175, 55, 0.2) 0%, transparent 50%)
          `
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-900/20 via-transparent to-emerald-900/25" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20 text-center w-full">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-6">
            <span className="text-white block mb-2 drop-shadow-lg">Market</span>
            <span className="block bg-gradient-to-r from-emerald-400 via-amber-200 to-white bg-clip-text text-transparent font-serif">
              News & Updates
            </span>
          </h1>
          <p className="text-xl lg:text-2xl text-white leading-relaxed max-w-4xl mx-auto mb-8">
            Live precious metals market news, analysis, and insights — updated automatically every 15 minutes.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="xl" variant="premium" className="group shadow-2xl" asChild>
              <Link href="/products">
                <TrendingUp className="mr-2 w-5 h-5" />
                Start Trading
                <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
            </Button>
            <Button size="xl" variant="professional" className="hover:bg-emerald-600/20 border border-amber-200/20 backdrop-blur-sm text-white" asChild>
              <Link href="/pricing">
                <Globe className="mr-2 w-5 h-5" />
                Live Prices
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Live feed section */}
      <section className="py-24 bg-gradient-to-b from-white to-emerald-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* Header + refresh bar */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-12 gap-4">
            <div>
              <h2 className="text-4xl lg:text-5xl font-bold text-emerald-900 mb-2">Latest Market News</h2>
              <p className="text-emerald-700">Live feed from Kitco News — the world&apos;s #1 precious metals news source</p>
            </div>
            <div className="flex items-center gap-3 text-sm text-emerald-600 bg-emerald-50 border border-emerald-100 rounded-xl px-4 py-2 shrink-0">
              <span className={`w-2 h-2 rounded-full ${loading ? 'bg-amber-400 animate-pulse' : 'bg-emerald-500 animate-pulse'}`} />
              {loading ? 'Loading…' : lastUpdated ? `Updated ${lastUpdated.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}` : 'Live'}
              <button
                onClick={() => fetchNews(true)}
                disabled={refreshing || loading}
                className="ml-1 p-1 hover:text-emerald-800 disabled:opacity-50 transition-colors"
                title="Refresh now"
              >
                <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>

          {loading ? (
            <NewsSkeleton />
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Featured article */}
              <div className="lg:col-span-2">
                {featured && (
                  <a
                    href={featured.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block bg-white rounded-2xl p-8 shadow-xl border border-emerald-100 hover:shadow-2xl hover:border-emerald-200 transition-all duration-300 group h-full"
                  >
                    <div className="flex items-center gap-4 mb-4">
                      <span className="px-3 py-1 bg-amber-500 text-white rounded-full text-sm font-medium">
                        Latest
                      </span>
                      <span className="flex items-center gap-1.5 text-emerald-600 text-sm">
                        <Calendar className="w-4 h-4" />
                        {featured.date}
                      </span>
                      <span className="text-emerald-500 text-sm">{featured.source}</span>
                    </div>
                    <h3 className="text-2xl font-bold text-emerald-900 mb-4 group-hover:text-emerald-700 transition-colors leading-snug">
                      {featured.title}
                    </h3>
                    <p className="text-emerald-700 leading-relaxed mb-6">{featured.excerpt}</p>
                    <div className="flex items-center gap-2 text-amber-600 font-semibold text-sm">
                      Read full article on Kitco News
                      <ExternalLink className="w-4 h-4" />
                    </div>
                  </a>
                )}
              </div>

              {/* Sidebar */}
              <div className="space-y-4">
                <div className="bg-white rounded-2xl p-6 shadow-lg border border-emerald-100">
                  <h3 className="text-lg font-bold text-emerald-900 mb-4 flex items-center gap-2">
                    <Newspaper className="w-5 h-5 text-amber-500" />
                    More Headlines
                  </h3>
                  <div className="space-y-4">
                    {articles.slice(1, 5).map((article, i) => (
                      <a
                        key={i}
                        href={article.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block group"
                      >
                        <p className="text-sm font-semibold text-emerald-900 group-hover:text-emerald-600 transition-colors leading-snug mb-1">
                          {article.title}
                        </p>
                        <p className="text-xs text-emerald-500 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {article.date}
                        </p>
                        {i < 3 && <div className="border-b border-emerald-100 mt-3" />}
                      </a>
                    ))}
                  </div>
                </div>

                <div className="bg-emerald-900 rounded-2xl p-6 text-white">
                  <p className="text-emerald-300 text-xs font-medium uppercase tracking-wider mb-2">Powered by</p>
                  <p className="text-white font-bold text-lg">Kitco News</p>
                  <p className="text-emerald-300 text-sm mt-1 mb-4">World&apos;s #1 precious metals news source since 1977</p>
                  <a
                    href="https://www.kitco.com/news/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-amber-400 text-sm font-semibold hover:text-amber-300 transition-colors"
                  >
                    Visit Kitco News <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Recent articles grid */}
      {!loading && rest.length > 0 && (
        <section className="py-24 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-4xl font-bold text-emerald-900 mb-12">More Articles</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {rest.map((article, i) => (
                <a
                  key={i}
                  href={article.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 border border-emerald-100 group"
                >
                  <div className="flex items-center justify-between mb-4">
                    <span className="px-3 py-1 bg-amber-50 text-amber-700 border border-amber-200 rounded-full text-xs font-medium truncate max-w-[140px]">
                      {article.category}
                    </span>
                    <ExternalLink className="w-4 h-4 text-emerald-300 group-hover:text-amber-500 transition-colors shrink-0" />
                  </div>
                  <h3 className="text-lg font-bold text-emerald-900 mb-3 group-hover:text-emerald-700 transition-colors leading-snug">
                    {article.title}
                  </h3>
                  <p className="text-emerald-600 text-sm leading-relaxed mb-4 line-clamp-3">{article.excerpt}</p>
                  <div className="flex items-center text-sm text-emerald-500">
                    <Calendar className="w-4 h-4 mr-1.5" />
                    {article.date}
                  </div>
                </a>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA */}
      <section
        className="py-32 relative text-white overflow-hidden"
        style={{
          background: `linear-gradient(135deg, #0D5C3D 0%, #0A4A32 20%, #083928 40%, #06281E 60%, #041814 80%, #020D09 100%)`
        }}
      >
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl lg:text-6xl font-bold mb-6 leading-tight">
            Ready to Act on Market Insights?
          </h2>
          <p className="text-xl lg:text-2xl mb-8 opacity-90 max-w-3xl mx-auto leading-relaxed">
            Use the latest market intelligence to make informed precious metals investment decisions.
          </p>
          <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
            <Button size="xl" variant="secondary" className="bg-amber-500 text-white hover:bg-amber-600 shadow-lg" asChild>
              <Link href="/products">
                <TrendingUp className="mr-2 w-5 h-5" />
                Start Trading Now
                <ArrowRight className="ml-2 w-5 h-5" />
              </Link>
            </Button>
            <Button size="xl" variant="outline" className="border-amber-200 text-white hover:bg-emerald-700" asChild>
              <Link href="/contact">
                <Newspaper className="mr-2 w-5 h-5" />
                Get Expert Analysis
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </MainLayout>
  );
}

function NewsSkeleton() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-pulse">
      <div className="lg:col-span-2 bg-white rounded-2xl p-8 shadow border border-emerald-100 space-y-4">
        <div className="h-4 bg-emerald-100 rounded w-1/4" />
        <div className="h-8 bg-emerald-100 rounded w-3/4" />
        <div className="h-4 bg-emerald-100 rounded w-full" />
        <div className="h-4 bg-emerald-100 rounded w-5/6" />
        <div className="h-4 bg-emerald-100 rounded w-2/3" />
      </div>
      <div className="space-y-4">
        <div className="bg-white rounded-2xl p-6 shadow border border-emerald-100 space-y-3">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="space-y-1">
              <div className="h-4 bg-emerald-100 rounded w-full" />
              <div className="h-3 bg-emerald-50 rounded w-1/3" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
