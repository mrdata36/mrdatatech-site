import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Clock, Search } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { ArticleCategory } from '../types';
import { formatDateShort } from '../utils/commerce';
import { EASE_ENGINEERING, RevealBlock } from '../components/MotionPrimitives';

const CATEGORIES: ('All' | ArticleCategory)[] = [
  'All',
  'Linux',
  'Cybersecurity',
  'Networking',
  'Software Dev',
  'IT Infrastructure',
];

export const InsightsPage: React.FC = () => {
  const { store, navigate, language, t } = useApp();
  const [category, setCategory] = useState<'All' | ArticleCategory>('All');
  const [query, setQuery] = useState('');

  const published = useMemo(
    () => store.articles.filter((a) => a.status === 'Published'),
    [store.articles]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return published.filter((a) => {
      if (category !== 'All' && a.category !== category) return false;
      if (!q) return true;
      const hay = `${a.titleEn} ${a.titleSw} ${a.excerptEn} ${a.excerptSw} ${a.category}`.toLowerCase();
      return hay.includes(q);
    });
  }, [category, published, query]);

  return (
    <div className="mx-auto max-w-[1280px] px-4 sm:px-6 py-14 space-y-10">
      <div className="max-w-2xl space-y-3">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-widest text-[#335C67]">
          MRDATA TECH · {t.nav.insights}
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#0A2540]">
          {t.insights.title}
        </h1>
        <p className="text-sm sm:text-base text-[#64748B]">{t.insights.subtitle}</p>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-1 rounded-lg border border-[#E2E8F0] bg-[#E2E8F0]/60 p-1 w-fit">
          {CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`relative px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                  active ? 'text-[#0A2540]' : 'text-[#64748B] hover:text-[#0A2540]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="insights-cat-pill"
                    transition={{ duration: 0.22, ease: EASE_ENGINEERING }}
                    className="absolute inset-0 rounded-md bg-white shadow-xs"
                  />
                )}
                <span className="relative z-10">{cat === 'All' ? t.insights.all : cat}</span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.insights.searchPlaceholder}
            aria-label={t.insights.searchPlaceholder}
            className="h-10 w-full rounded-md border border-[#E2E8F0] bg-white pl-9 pr-3 text-xs text-[#0A2540] placeholder:text-[#94A3B8] focus:border-[#00D4FF] focus:outline-none focus:ring-2 focus:ring-[#00D4FF]/20"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-12 text-center text-sm text-[#64748B]">
          {t.insights.empty}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((article, idx) => (
            <RevealBlock key={article.id} delay={idx * 0.04}>
              <article
                onClick={() => navigate(`/insights/${article.slug}`)}
                className="group flex h-full cursor-pointer flex-col justify-between rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-xs transition-colors hover:border-[#00D4FF]"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-mono font-semibold text-[#335C67]">
                      {article.category}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[#64748B] font-mono">
                      <Clock className="w-3 h-3" />
                      {article.readTimeMin} {t.insights.minRead}
                    </span>
                  </div>
                  <h2 className="text-lg font-bold tracking-tight text-[#0A2540] group-hover:text-[#0A2540]">
                    {language === 'sw' ? article.titleSw : article.titleEn}
                  </h2>
                  <p className="text-sm text-[#64748B] leading-relaxed">
                    {language === 'sw' ? article.excerptSw : article.excerptEn}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-[#E2E8F0] pt-4 text-xs">
                  <span className="font-mono text-[#64748B]">
                    {formatDateShort(article.publishedAt, language)}
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-[#0A2540] group-hover:text-[#335C67]">
                    {t.insights.readArticle}
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </div>
              </article>
            </RevealBlock>
          ))}
        </div>
      )}
    </div>
  );
};
