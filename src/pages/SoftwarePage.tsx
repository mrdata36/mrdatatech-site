import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Download, ExternalLink, Search } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { SoftwareProduct } from '../types';
import {
  EASE_ENGINEERING,
  SpotlightCard,
  StatusLabel,
} from '../components/MotionPrimitives';
import { SoftwareCoverPreview } from '../components/SoftwareCoverPreview';
import { SoftwareDownloadModal } from '../components/SoftwareDownloadModal';
import { formatTZS, isValidDirectDownloadUrl } from '../utils/commerce';

const CATEGORIES = ['All', 'Pharmacy', 'Education', 'Business', 'POS & Inventory'] as const;

export const SoftwarePage: React.FC = () => {
  const { store, navigate, t, language, openBookingModal } = useApp();
  const [category, setCategory] = useState<string>('All');
  const [query, setQuery] = useState('');
  const [downloadProduct, setDownloadProduct] = useState<SoftwareProduct | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return store.products.filter((p) => {
      const catMatch =
        category === 'All' ||
        p.category === category ||
        (category === 'POS & Inventory' &&
          (p.category === 'Pharmacy' || p.category === 'Business' || p.category === 'POS & Inventory'));
      if (!catMatch) return false;
      if (!q) return true;
      const haystack = `${p.name} ${p.nameSw} ${p.summaryEn} ${p.summarySw} ${p.featuresEn.join(' ')}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [category, query, store.products]);

  return (
    <div className="mx-auto max-w-[1280px] px-4 sm:px-6 py-14 space-y-10">
      <div className="space-y-3 max-w-2xl">
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#0A2540]">
          {t.software.title}
        </h1>
        <p className="text-sm sm:text-base text-[#64748B]">{t.software.subtitle}</p>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between border-y border-[#E2E8F0] py-4">
        <div
          role="tablist"
          aria-label="Software categories"
          className="flex flex-wrap items-center gap-1 rounded-lg border border-[#E2E8F0] bg-[#E2E8F0]/60 p-1 w-fit"
        >
          {CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                role="tab"
                aria-selected={active}
                type="button"
                onClick={() => setCategory(cat)}
                className={`relative px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                  active ? 'text-[#0A2540]' : 'text-[#64748B] hover:text-[#0A2540]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="software-category-pill"
                    transition={{ duration: 0.24, ease: EASE_ENGINEERING }}
                    className="absolute inset-0 rounded-md bg-white shadow-xs"
                  />
                )}
                <span className="relative z-10">{cat === 'All' ? t.software.allCategories : cat}</span>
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
            placeholder={t.software.searchPlaceholder}
            aria-label={t.software.searchPlaceholder}
            className="h-10 w-full rounded-md border border-[#E2E8F0] bg-white pl-9 pr-3 text-sm text-[#0A2540] placeholder:text-[#94A3B8] focus:border-[#00D4FF] focus:outline-none focus:ring-2 focus:ring-[#00D4FF]/20"
          />
        </div>
      </div>

      {/* Product Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-12 text-center space-y-4">
          <p className="text-sm text-[#64748B]">{t.software.emptySearch}</p>
          <button
            type="button"
            onClick={() => {
              setCategory('All');
              setQuery('');
            }}
            className="h-9 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-4 text-xs font-semibold text-[#0A2540] hover:border-[#94A3B8]"
          >
            {t.software.resetFilters}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {filtered.map((product) => {
            const title = language === 'sw' ? product.nameSw : product.name;
            const summary = language === 'sw' ? product.summarySw : product.summaryEn;
            const basePrice = product.tiers[0]?.priceTzs ?? 0;

            return (
              <SpotlightCard key={product.id} className="p-5 flex flex-col justify-between gap-5 shadow-xs">
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-xs text-[#64748B]">
                    <StatusLabel status={product.status} />
                    <span aria-hidden="true">·</span>
                    <span className="font-mono text-[11px] text-[#335C67]">{product.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono text-[11px]">{product.version}</span>
                  </div>

                  <div>
                    <h2 className="text-lg font-bold text-[#0A2540]">{title}</h2>
                    <p className="mt-2 text-sm text-[#64748B] leading-relaxed">{summary}</p>
                  </div>

                  <SoftwareCoverPreview product={product} compact alt={`${title} preview`} />
                </div>

                <div className="border-t border-[#E2E8F0] pt-4 space-y-3">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-xs text-[#64748B] truncate">
                      {product.platform || product.connectivity}
                      {product.fileSizeLabel ? ` · ${product.fileSizeLabel}` : ''}
                    </span>
                    <span className="font-mono text-base font-bold text-[#0A2540] tabular-nums shrink-0">
                      {formatTZS(basePrice)}
                    </span>
                  </div>
                  <div className="space-y-2">
                    {(product.downloadAccess ?? 'licensed') === 'free_trial' &&
                    isValidDirectDownloadUrl(product.downloadUrl) ? (
                      <a
                        href={product.downloadUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-md bg-[#00D4FF] text-xs font-semibold text-[#0A2540] hover:bg-[#00BFE6] transition-colors"
                      >
                        <Download className="w-3.5 h-3.5" />
                        {t.software.downloadBtn}
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setDownloadProduct(product)}
                        className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-md bg-[#00D4FF] text-xs font-semibold text-[#0A2540] hover:bg-[#00BFE6] transition-colors"
                      >
                        <Download className="w-3.5 h-3.5" />
                        {t.software.getSoftware}
                      </button>
                    )}
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => openBookingModal(`${product.name} (Demo Request)`)}
                        className="h-9 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold text-[#0A2540] hover:border-[#94A3B8]"
                      >
                        {t.software.requestDemo}
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate(`/software/${product.slug}`)}
                        className="h-9 rounded-md bg-[#0A2540] text-xs font-semibold text-[#F8FAFC] hover:bg-[#0F172A]"
                      >
                        {t.software.details}
                      </button>
                    </div>
                  </div>
                </div>
              </SpotlightCard>
            );
          })}
        </div>
      )}

      <SoftwareDownloadModal
        product={downloadProduct}
        onClose={() => setDownloadProduct(null)}
      />
    </div>
  );
};
