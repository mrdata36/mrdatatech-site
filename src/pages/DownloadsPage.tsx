import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Download,
  ExternalLink,
  FileText,
  HardDrive,
  KeyRound,
  MessageCircle,
  Monitor,
  Search,
  ShoppingBag,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { SoftwareProduct } from '../types';
import { EASE_ENGINEERING, SpotlightCard, StatusLabel } from '../components/MotionPrimitives';
import { SoftwareCoverPreview } from '../components/SoftwareCoverPreview';
import { SoftwareDownloadModal } from '../components/SoftwareDownloadModal';
import {
  buildWhatsAppUrl,
  formatTZS,
  isValidDirectDownloadUrl,
} from '../utils/commerce';

type AccessFilter = 'all' | 'free_trial' | 'licensed';

export const DownloadsPage: React.FC = () => {
  const { store, language, t, navigate, addToCart, currentCustomer } = useApp();
  const [filter, setFilter] = useState<AccessFilter>('all');
  const [query, setQuery] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<SoftwareProduct | null>(null);

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return store.products.filter((p) => {
      const access = p.downloadAccess ?? 'licensed';
      if (filter !== 'all' && access !== filter) return false;
      if (!q) return true;
      const haystack = `${p.name} ${p.nameSw} ${p.version} ${p.platform ?? ''} ${p.releaseNotesEn ?? ''} ${p.releaseNotesSw ?? ''}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [filter, query, store.products]);

  const activeReleases = useMemo(
    () => store.releases.filter((r) => r.status === 'Active'),
    [store.releases]
  );

  const handleBuyLicense = (product: SoftwareProduct) => {
    const baseTier = product.tiers[0];
    if (!baseTier) {
      navigate(`/software/${product.slug}`);
      return;
    }
    const title = language === 'sw' ? product.nameSw : product.name;
    addToCart({
      productId: product.id,
      productSlug: product.slug,
      productName: title,
      tierKey: baseTier.key,
      tierLabel: language === 'sw' ? baseTier.labelSw : baseTier.labelEn,
      unitPriceTzs: baseTier.priceTzs,
      quantity: 1,
      includeAnnualSupport: false,
      annualSupportTzs: baseTier.annualSupportTzs,
    });
  };

  return (
    <div className="mx-auto max-w-[1280px] px-4 sm:px-6 py-14 space-y-12">
      {/* Header */}
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl space-y-3">
          <p className="font-mono text-xs font-semibold tracking-[0.16em] text-[#335C67]">
            {store.settings.tagline}
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#0A2540]">
            {t.downloadsHub.title}
          </h1>
          <p className="text-sm sm:text-base text-[#64748B]">{t.downloadsHub.subtitle}</p>
        </div>

        <button
          type="button"
          onClick={() => navigate(currentCustomer ? '/customer/downloads' : '/customer/login')}
          className="inline-flex h-10 items-center gap-2 rounded-md border border-[#E2E8F0] bg-white px-4 text-xs font-semibold text-[#0A2540] hover:border-[#00D4FF] w-fit shadow-xs shrink-0"
        >
          <KeyRound className="w-3.5 h-3.5 text-[#335C67]" />
          {t.software.openCustomerDownloads}
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between border-y border-[#E2E8F0] py-4">
        <div
          role="tablist"
          aria-label="Download access filter"
          className="flex flex-wrap items-center gap-1 rounded-lg border border-[#E2E8F0] bg-[#E2E8F0]/60 p-1 w-fit"
        >
          {(
            [
              { id: 'all', label: t.downloadsHub.filterAll },
              { id: 'free_trial', label: t.downloadsHub.filterFree },
              { id: 'licensed', label: t.downloadsHub.filterLicensed },
            ] as const
          ).map((item) => {
            const active = filter === item.id;
            return (
              <button
                key={item.id}
                role="tab"
                aria-selected={active}
                type="button"
                onClick={() => setFilter(item.id)}
                className={`relative px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                  active ? 'text-[#0A2540]' : 'text-[#64748B] hover:text-[#0A2540]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="downloads-filter-pill"
                    transition={{ duration: 0.24, ease: EASE_ENGINEERING }}
                    className="absolute inset-0 rounded-md bg-white shadow-xs"
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-96">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.downloadsHub.searchPlaceholder}
            aria-label={t.downloadsHub.searchPlaceholder}
            className="h-10 w-full rounded-md border border-[#E2E8F0] bg-white pl-9 pr-3 text-sm text-[#0A2540] placeholder:text-[#94A3B8] focus:border-[#00D4FF] focus:outline-none focus:ring-2 focus:ring-[#00D4FF]/20"
          />
        </div>
      </div>

      {/* Product Releases Grid */}
      {filteredProducts.length === 0 ? (
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-12 text-center space-y-4">
          <p className="text-sm text-[#64748B]">{t.downloadsHub.empty}</p>
          <button
            type="button"
            onClick={() => {
              setFilter('all');
              setQuery('');
            }}
            className="h-9 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-4 text-xs font-semibold text-[#0A2540]"
          >
            {t.software.resetFilters}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {filteredProducts.map((product) => {
            const title = language === 'sw' ? product.nameSw : product.name;
            const releaseNotes =
              (language === 'sw' ? product.releaseNotesSw : product.releaseNotesEn) ||
              (language === 'sw' ? product.summarySw : product.summaryEn);
            const platform = product.platform || product.connectivity;
            const fileSize = product.fileSizeLabel || '—';
            const isLicensed = (product.downloadAccess ?? 'licensed') === 'licensed';
            const hasDirectUrl = isValidDirectDownloadUrl(product.downloadUrl);
            const baseTier = product.tiers[0];

            const waKeyUrl = buildWhatsAppUrl({
              phone: store.settings.whatsappNumber,
              itemName: title,
              tierLabel: baseTier ? (language === 'sw' ? baseTier.labelSw : baseTier.labelEn) : undefined,
              priceTzs: baseTier?.priceTzs,
              language,
              context: 'license',
            });

            return (
              <SpotlightCard
                key={product.id}
                className="p-5 flex flex-col justify-between gap-5 shadow-xs"
              >
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <StatusLabel status={product.status} />
                    <span
                      className={`font-mono text-[11px] font-semibold ${
                        isLicensed ? 'text-amber-700' : 'text-emerald-700'
                      }`}
                    >
                      {isLicensed ? t.software.licensedEdition : t.software.freeTrial}
                    </span>
                  </div>

                  <SoftwareCoverPreview product={product} compact alt={`${title} preview`} />

                  <div className="space-y-1.5">
                    <h2 className="text-lg font-bold text-[#0A2540]">{title}</h2>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] text-[#335C67]">
                      <span>{product.version}</span>
                      <span className="inline-flex items-center gap-1">
                        <HardDrive className="w-3 h-3 text-[#64748B]" />
                        {fileSize}
                      </span>
                    </div>
                    <p className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#64748B]">
                      <Monitor className="w-3 h-3 shrink-0" />
                      <span>{platform}</span>
                    </p>
                  </div>

                  <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3 space-y-1">
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-[#335C67]">
                      {t.software.releaseNotes}
                    </p>
                    <p className="text-xs text-[#64748B] leading-relaxed">{releaseNotes}</p>
                  </div>
                </div>

                <div className="border-t border-[#E2E8F0] pt-4 space-y-2.5">
                  <div className="flex items-baseline justify-between">
                    <span className="text-[11px] text-[#64748B]">{t.services.startingFrom}</span>
                    <span className="font-mono text-sm font-bold text-[#0A2540] tabular-nums">
                      {formatTZS(baseTier?.priceTzs ?? 0)}
                    </span>
                  </div>

                  {!isLicensed && hasDirectUrl ? (
                    <a
                      href={product.downloadUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-md bg-[#00D4FF] text-xs font-semibold text-[#0A2540] hover:bg-[#00BFE6] transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                      {t.software.downloadBtn}
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setSelectedProduct(product)}
                      className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-md bg-[#00D4FF] text-xs font-semibold text-[#0A2540] hover:bg-[#00BFE6] transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                      {t.software.downloadBtn}
                    </button>
                  )}

                  {isLicensed ? (
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => handleBuyLicense(product)}
                        className="inline-flex h-9 items-center justify-center gap-1.5 rounded-md bg-[#0A2540] text-xs font-semibold text-[#F8FAFC] hover:bg-[#0F172A] px-2 whitespace-nowrap"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        {t.software.buyLicense}
                      </button>
                      <a
                        href={waKeyUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-9 items-center justify-center gap-1.5 rounded-md border border-emerald-300 bg-emerald-50 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 px-2 whitespace-nowrap"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        WhatsApp
                      </a>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => navigate(`/software/${product.slug}`)}
                      className="h-9 w-full rounded-md border border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold text-[#0A2540] hover:border-[#94A3B8]"
                    >
                      {t.software.details}
                    </button>
                  )}
                </div>
              </SpotlightCard>
            );
          })}
        </div>
      )}

      {/* Companion Release Files from Admin -> Releases */}
      {activeReleases.length > 0 && (
        <section className="space-y-4 border-t border-[#E2E8F0] pt-10">
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-[#0A2540]">{t.downloadsHub.companionFiles}</h2>
            <p className="text-sm text-[#64748B]">{t.downloadsHub.companionSub}</p>
          </div>

          <div className="overflow-x-auto rounded-xl border border-[#E2E8F0] bg-white shadow-xs">
            <table className="w-full min-w-[680px] text-sm">
              <thead>
                <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-left text-xs text-[#335C67]">
                  <th className="px-5 py-3 font-semibold">Product</th>
                  <th className="px-5 py-3 font-semibold">File</th>
                  <th className="px-5 py-3 font-semibold">Type</th>
                  <th className="px-5 py-3 font-semibold">Version</th>
                  <th className="px-5 py-3 font-semibold">Size</th>
                  <th className="px-5 py-3 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {activeReleases.map((rel) => {
                  const direct = isValidDirectDownloadUrl(rel.downloadUrl);
                  const linkedProduct = store.products.find((p) => p.id === rel.productId);
                  return (
                    <tr key={rel.id} className="hover:bg-[#F8FAFC]">
                      <td className="px-5 py-3.5 font-semibold text-[#0A2540]">{rel.productName}</td>
                      <td className="px-5 py-3.5 font-mono text-xs text-[#335C67]">
                        <span className="inline-flex items-center gap-1.5">
                          <FileText className="w-3.5 h-3.5 text-[#94A3B8]" />
                          {rel.fileLabel}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-[#64748B]">{rel.fileType}</td>
                      <td className="px-5 py-3.5 font-mono text-xs text-[#0A2540]">{rel.version}</td>
                      <td className="px-5 py-3.5 font-mono text-xs text-[#64748B]">{rel.fileSizeLabel}</td>
                      <td className="px-5 py-3.5 text-right">
                        {direct ? (
                          <a
                            href={rel.downloadUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex h-8 items-center gap-1 rounded-md border border-[#E2E8F0] bg-white px-3 text-xs font-semibold text-[#0A2540] hover:border-[#00D4FF]"
                          >
                            <Download className="w-3 h-3" />
                            {t.software.downloadBtn}
                          </a>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              if (linkedProduct) {
                                setSelectedProduct(linkedProduct);
                              } else {
                                navigate(currentCustomer ? '/customer/downloads' : '/customer/login');
                              }
                            }}
                            className="inline-flex h-8 items-center gap-1 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-xs font-semibold text-[#335C67] hover:border-[#00D4FF] hover:text-[#0A2540]"
                          >
                            <KeyRound className="w-3 h-3" />
                            {t.software.getSoftware}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <SoftwareDownloadModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
      />
    </div>
  );
};
