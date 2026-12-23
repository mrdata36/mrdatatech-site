import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ChevronDown,
  Download,
  ExternalLink,
  HardDrive,
  MessageCircle,
  Monitor,
  ShoppingBag,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { LicenseTierKey } from '../types';
import { EASE_ENGINEERING, StatusLabel } from '../components/MotionPrimitives';
import { SoftwareCoverPreview } from '../components/SoftwareCoverPreview';
import { SoftwareDownloadModal } from '../components/SoftwareDownloadModal';
import {
  buildWhatsAppUrl,
  formatTZS,
  isValidDirectDownloadUrl,
} from '../utils/commerce';

export const ProductDetailPage: React.FC<{ slug: string }> = ({ slug }) => {
  const { store, navigate, addToCart, openBookingModal, t, language } = useApp();
  const product = store.products.find((p) => p.slug === slug);

  const [tierKey, setTierKey] = useState<LicenseTierKey>('single');
  const [includeSupport, setIncludeSupport] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [showDownloadModal, setShowDownloadModal] = useState(false);

  if (!product) {
    return (
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 py-24 text-center space-y-4">
        <h1 className="text-2xl font-bold text-[#0A2540]">Software not found</h1>
        <button
          type="button"
          onClick={() => navigate('/software')}
          className="h-10 rounded-md bg-[#00D4FF] px-4 text-sm font-semibold text-[#0A2540]"
        >
          {t.software.backToCatalogue}
        </button>
      </div>
    );
  }

  const activeTier = product.tiers.find((tier) => tier.key === tierKey) ?? product.tiers[0];
  const title = language === 'sw' ? product.nameSw : product.name;
  const description = language === 'sw' ? product.descriptionSw : product.descriptionEn;
  const features = language === 'sw' ? product.featuresSw : product.featuresEn;
  const requirements = language === 'sw' ? product.requirementsSw : product.requirementsEn;
  const tierLabel = language === 'sw' ? activeTier.labelSw : activeTier.labelEn;
  const totalPrice = activeTier.priceTzs + (includeSupport ? activeTier.annualSupportTzs : 0);

  const waUrl = buildWhatsAppUrl({
    phone: store.settings.whatsappNumber,
    itemName: title,
    tierLabel,
    priceTzs: totalPrice,
    language,
    context: 'software',
  });

  const handleAddToCart = () => {
    addToCart({
      productId: product.id,
      productSlug: product.slug,
      productName: title,
      tierKey: activeTier.key,
      tierLabel,
      unitPriceTzs: activeTier.priceTzs,
      quantity: 1,
      includeAnnualSupport: includeSupport,
      annualSupportTzs: activeTier.annualSupportTzs,
    });
  };

  return (
    <div className="mx-auto max-w-[1280px] px-4 sm:px-6 py-12 space-y-14">
      {/* Breadcrumb back */}
      <button
        type="button"
        onClick={() => navigate('/software')}
        className="inline-flex items-center gap-2 text-xs font-semibold text-[#335C67] hover:text-[#0A2540]"
      >
        <ArrowLeft className="w-4 h-4" />
        {t.software.backToCatalogue}
      </button>

      {/* Main Split */}
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 items-start">
        <div className="lg:col-span-7 space-y-8">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B]">
              <StatusLabel status={product.status} />
              <span aria-hidden="true">·</span>
              <span className="font-mono text-[11px] text-[#335C67]">{product.category}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono text-[11px]">{product.version}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono text-[11px] font-semibold text-[#0A2540]">{product.connectivity}</span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#0A2540]">
              {title}
            </h1>
            <p className="text-sm sm:text-base text-[#64748B] leading-relaxed">{description}</p>
          </div>

          <SoftwareCoverPreview product={product} alt={`${title} screenshot`} />

          {/* Release Metadata & Notes */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="rounded-lg border border-[#E2E8F0] bg-white p-3.5 flex items-center gap-2.5 shadow-xs">
              <Monitor className="w-4 h-4 text-[#335C67] shrink-0" />
              <div>
                <p className="text-[11px] text-[#64748B]">{t.software.platform}</p>
                <p className="font-mono font-semibold text-[#0A2540]">
                  {product.platform || product.connectivity}
                </p>
              </div>
            </div>
            <div className="rounded-lg border border-[#E2E8F0] bg-white p-3.5 flex items-center gap-2.5 shadow-xs">
              <HardDrive className="w-4 h-4 text-[#335C67] shrink-0" />
              <div>
                <p className="text-[11px] text-[#64748B]">{t.software.fileSize}</p>
                <p className="font-mono font-semibold text-[#0A2540]">
                  {product.fileSizeLabel || '—'} ·{' '}
                  {(product.downloadAccess ?? 'licensed') === 'free_trial'
                    ? t.software.freeTrial
                    : t.software.licensedEdition}
                </p>
              </div>
            </div>
          </div>

          {(product.releaseNotesEn || product.releaseNotesSw) && (
            <section className="rounded-xl border border-[#E2E8F0] bg-white p-5 space-y-2 shadow-xs">
              <h2 className="text-xs font-semibold uppercase tracking-wide text-[#335C67]">
                {t.software.releaseNotes} — {product.version}
              </h2>
              <p className="text-sm text-[#64748B] leading-relaxed">
                {language === 'sw'
                  ? product.releaseNotesSw || product.releaseNotesEn
                  : product.releaseNotesEn || product.releaseNotesSw}
              </p>
            </section>
          )}

          {/* Features */}
          <section className="space-y-4 border-t border-[#E2E8F0] pt-8">
            <h2 className="text-xl font-bold text-[#0A2540]">{t.software.features}</h2>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-[#335C67]">
              {features.map((feat) => (
                <li
                  key={feat}
                  className="flex items-start gap-2.5 rounded-lg border border-[#E2E8F0] bg-white p-3.5 shadow-xs"
                >
                  <span className="font-mono font-bold text-[#00BFE6] mt-0.5">—</span>
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* System Requirements */}
          <section className="space-y-4 border-t border-[#E2E8F0] pt-8">
            <h2 className="text-xl font-bold text-[#0A2540]">{t.software.requirements}</h2>
            <ul className="space-y-2.5 text-sm text-[#64748B]">
              {requirements.map((req) => (
                <li key={req} className="flex items-start gap-2.5">
                  <span className="font-mono font-bold text-[#335C67]">·</span>
                  <span>{req}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* FAQs */}
          {product.faqs.length > 0 && (
            <section className="space-y-4 border-t border-[#E2E8F0] pt-8">
              <h2 className="text-xl font-bold text-[#0A2540]">{t.software.faqs}</h2>
              <div className="divide-y divide-[#E2E8F0] rounded-xl border border-[#E2E8F0] bg-white shadow-xs">
                {product.faqs.map((faq, idx) => {
                  const isOpen = openFaq === idx;
                  return (
                    <div key={idx}>
                      <button
                        type="button"
                        onClick={() => setOpenFaq(isOpen ? null : idx)}
                        aria-expanded={isOpen}
                        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-[#0A2540]"
                      >
                        <span>{language === 'sw' ? faq.qSw : faq.qEn}</span>
                        <ChevronDown
                          className={`w-4 h-4 text-[#64748B] shrink-0 transition-transform ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                      {isOpen && (
                        <div className="px-5 pb-4 text-sm text-[#64748B] leading-relaxed">
                          {language === 'sw' ? faq.aSw : faq.aEn}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </div>

        {/* Sticky Licensing Configurator */}
        <aside className="lg:col-span-5 lg:sticky lg:top-24 rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-6 shadow-sm">
          <div className="space-y-3">
            <h2 className="text-sm font-bold text-[#0A2540]">{t.software.licensing}</h2>
            <div className="grid grid-cols-1 gap-2">
              {product.tiers.map((tier) => {
                const selected = tier.key === activeTier.key;
                return (
                  <button
                    key={tier.key}
                    type="button"
                    onClick={() => setTierKey(tier.key)}
                    className={`relative rounded-lg border p-3.5 text-left transition-colors ${
                      selected
                        ? 'border-[#00D4FF] bg-[#00D4FF]/10'
                        : 'border-[#E2E8F0] bg-[#F8FAFC] hover:border-[#94A3B8]'
                    }`}
                  >
                    {selected && (
                      <motion.span
                        layoutId="tier-selected-ring"
                        transition={{ duration: 0.22, ease: EASE_ENGINEERING }}
                        className="absolute inset-0 rounded-lg border-2 border-[#00D4FF] pointer-events-none"
                      />
                    )}
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-sm font-semibold text-[#0A2540]">
                        {language === 'sw' ? tier.labelSw : tier.labelEn}
                      </span>
                      <span className="font-mono text-sm font-bold text-[#0A2540] tabular-nums">
                        {formatTZS(tier.priceTzs)}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#64748B]">
                      {language === 'sw' ? tier.descriptionSw : tier.descriptionEn}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <label className="flex items-start justify-between gap-3 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 cursor-pointer">
            <div className="flex items-start gap-2.5">
              <input
                type="checkbox"
                checked={includeSupport}
                onChange={(e) => setIncludeSupport(e.target.checked)}
                className="mt-0.5 accent-[#0A2540]"
              />
              <div>
                <p className="text-xs font-semibold text-[#0A2540]">{t.software.includeSupport}</p>
                <p className="text-[11px] text-[#64748B] mt-0.5">
                  Updates, backup checks & priority helpdesk.
                </p>
              </div>
            </div>
            <span className="font-mono text-xs font-semibold text-[#335C67] tabular-nums shrink-0">
              +{formatTZS(activeTier.annualSupportTzs)}
            </span>
          </label>

          <div className="border-t border-[#E2E8F0] pt-4 flex items-baseline justify-between">
            <span className="text-xs text-[#64748B]">{t.cart.subtotal}</span>
            <span className="font-mono text-2xl font-bold text-[#0A2540] tabular-nums">
              {formatTZS(totalPrice)}
            </span>
          </div>

          <div className="space-y-2.5">
            <button
              type="button"
              onClick={handleAddToCart}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-md bg-[#00D4FF] text-sm font-semibold text-[#0A2540] hover:bg-[#00BFE6] transition-colors"
            >
              <ShoppingBag className="w-4 h-4" />
              {t.software.addToCart}
            </button>

            {(product.downloadAccess ?? 'licensed') === 'free_trial' &&
            isValidDirectDownloadUrl(product.downloadUrl) ? (
              <a
                href={product.downloadUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-10 w-full items-center justify-center gap-2 rounded-md bg-[#0A2540] text-sm font-semibold text-[#F8FAFC] hover:bg-[#0F172A] transition-colors"
              >
                <Download className="w-4 h-4 text-[#00D4FF]" />
                {t.software.downloadBtn}
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            ) : (
              <button
                type="button"
                onClick={() => setShowDownloadModal(true)}
                className="flex h-10 w-full items-center justify-center gap-2 rounded-md bg-[#0A2540] text-sm font-semibold text-[#F8FAFC] hover:bg-[#0F172A] transition-colors"
              >
                <Download className="w-4 h-4 text-[#00D4FF]" />
                {t.software.getSoftware}
              </button>
            )}

            <button
              type="button"
              onClick={() => openBookingModal(`${product.name} — ${activeTier.labelEn} (Demo)`)}
              className="flex h-10 w-full items-center justify-center rounded-md border border-[#E2E8F0] bg-[#F8FAFC] text-sm font-semibold text-[#0A2540] hover:border-[#94A3B8]"
            >
              {t.software.requestDemo}
            </button>

            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-10 w-full items-center justify-center gap-2 rounded-md border border-emerald-300 bg-emerald-50 text-sm font-semibold text-emerald-800 hover:bg-emerald-100 transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              {t.software.askWhatsApp}
            </a>
          </div>
        </aside>
      </div>

      <SoftwareDownloadModal
        product={showDownloadModal ? product : null}
        onClose={() => setShowDownloadModal(false)}
      />
    </div>
  );
};
