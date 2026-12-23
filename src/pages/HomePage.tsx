import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Code2,
  Download,
  ExternalLink,
  Headset,
  MessageCircle,
  Palette,
  Server,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { SoftwareProduct } from '../types';
import {
  EASE_ENGINEERING,
  RevealBlock,
  SpotlightCard,
  StatusLabel,
} from '../components/MotionPrimitives';
import { SoftwareCoverPreview } from '../components/SoftwareCoverPreview';
import { SoftwareDownloadModal } from '../components/SoftwareDownloadModal';
import { TopologyHero } from '../components/TopologyHero';
import {
  buildWhatsAppUrl,
  formatTZS,
  isValidDirectDownloadUrl,
} from '../utils/commerce';

const SERVICE_ICONS = {
  code: Code2,
  headset: Headset,
  shield: ShieldCheck,
  server: Server,
  palette: Palette,
};

export const HomePage: React.FC = () => {
  const { navigate, store, t, language, openBookingModal } = useApp();
  const [downloadProduct, setDownloadProduct] = useState<SoftwareProduct | null>(null);
  const featuredProducts = store.products.filter((p) => p.featured).slice(0, 3);
  const generalWa = buildWhatsAppUrl({
    phone: store.settings.whatsappNumber,
    itemName: 'MRDATA TECH',
    language,
    context: 'general',
  });

  return (
    <div className="space-y-24 pb-8">
      {/* HERO */}
      <section className="relative overflow-hidden border-b border-[#E2E8F0] bg-[#F8FAFC]">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 pt-14 pb-16 lg:pt-20 lg:pb-24">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6 space-y-6">
              <motion.p
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, ease: EASE_ENGINEERING }}
                className="font-mono text-xs font-semibold tracking-[0.18em] text-[#335C67]"
              >
                {t.hero.kicker}
              </motion.p>

              <motion.h1
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.08, ease: EASE_ENGINEERING }}
                className="text-balance text-[clamp(2.25rem,3.9vw,3.3rem)] font-bold leading-[1.09] tracking-tight text-[#0A2540]"
              >
                {t.hero.headline}
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.16, ease: EASE_ENGINEERING }}
                className="text-[15px] sm:text-base leading-relaxed text-[#64748B] max-w-xl"
              >
                {t.hero.subhead}
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.24, ease: EASE_ENGINEERING }}
                className="flex flex-wrap items-center gap-3 pt-2"
              >
                <button
                  type="button"
                  onClick={() => navigate('/software')}
                  className="inline-flex h-11 items-center gap-2 rounded-md bg-[#00D4FF] px-5 text-sm font-semibold text-[#0A2540] hover:bg-[#00BFE6] transition-colors whitespace-nowrap"
                >
                  {t.hero.primaryCta}
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/pricing')}
                  className="inline-flex h-11 items-center rounded-md border border-[#E2E8F0] bg-white px-5 text-sm font-semibold text-[#0A2540] hover:border-[#94A3B8] transition-colors whitespace-nowrap shadow-xs"
                >
                  {t.hero.secondaryCta}
                </button>
              </motion.div>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2, ease: EASE_ENGINEERING }}
              className="lg:col-span-6"
            >
              <TopologyHero caption={t.hero.topologyLabel} />
            </motion.div>
          </div>
        </div>
      </section>

      {/* CORE DISCIPLINES STRIP */}
      <section className="mx-auto max-w-[1280px] px-4 sm:px-6 -mt-12">
        <div className="grid grid-cols-2 gap-y-5 gap-x-6 border-y border-[#E2E8F0] py-6 sm:grid-cols-3 lg:grid-cols-6">
          {t.disciplines.map((d) => (
            <div key={d.num} className="space-y-1">
              <p className="font-mono text-[11px] font-semibold text-[#335C67] tabular-nums">{d.num}</p>
              <p className="text-sm font-semibold text-[#0A2540]">{d.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FEATURED SOFTWARE BENTO GRID */}
      <section className="mx-auto max-w-[1280px] px-4 sm:px-6">
        <RevealBlock className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between mb-10">
          <div className="space-y-2 max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0A2540]">
              {t.home.featuredSoftwareTitle}
            </h2>
            <p className="text-sm sm:text-[15px] text-[#64748B]">{t.home.featuredSoftwareDesc}</p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/software')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0A2540] hover:text-[#335C67] whitespace-nowrap shrink-0 underline decoration-[#00D4FF] decoration-2 underline-offset-4"
          >
            {t.home.viewAllSoftware}
            <ArrowRight className="w-4 h-4" />
          </button>
        </RevealBlock>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {featuredProducts.map((product, idx) => {
            const isHeroBento = idx === 0;
            const startingPrice = product.tiers[0]?.priceTzs ?? 0;
            const title = language === 'sw' ? product.nameSw : product.name;
            const summary = language === 'sw' ? product.summarySw : product.summaryEn;
            const highlights = (language === 'sw' ? product.highlightsSw : product.highlightsEn).slice(0, 4);

            return (
              <RevealBlock
                key={product.id}
                delay={idx * 0.06}
                className={isHeroBento ? 'lg:col-span-7' : idx === 1 ? 'lg:col-span-5' : 'lg:col-span-12'}
              >
                <SpotlightCard className="h-full p-6 flex flex-col justify-between gap-6 shadow-xs">
                  <div className={idx === 2 ? 'grid grid-cols-1 lg:grid-cols-12 gap-6 items-center' : 'space-y-5'}>
                    <div className={idx === 2 ? 'lg:col-span-6 space-y-4' : 'space-y-4'}>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B]">
                        <StatusLabel status={product.status} />
                        <span aria-hidden="true">·</span>
                        <span className="font-mono text-[11px] text-[#335C67]">{product.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono text-[11px]">{product.connectivity}</span>
                      </div>

                      <div>
                        <h3 className="text-xl font-bold text-[#0A2540]">{title}</h3>
                        <p className="mt-2 text-sm text-[#64748B] leading-relaxed">{summary}</p>
                      </div>

                      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 text-xs text-[#335C67]">
                        {highlights.map((h) => (
                          <li key={h} className="flex items-start gap-2">
                            <span className="text-[#00BFE6] font-bold mt-0.5">—</span>
                            <span>{h}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className={idx === 2 ? 'lg:col-span-6' : ''}>
                      <SoftwareCoverPreview product={product} compact={idx === 1} alt={`${title} preview`} />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#E2E8F0] pt-4">
                    <div>
                      <p className="text-[11px] text-[#64748B]">
                        {t.services.startingFrom}
                        {product.fileSizeLabel ? (
                          <span className="font-mono ml-2 text-[#335C67]">· {product.fileSizeLabel}</span>
                        ) : null}
                      </p>
                      <p className="font-mono text-base font-bold text-[#0A2540] tabular-nums">
                        {formatTZS(startingPrice)}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {(product.downloadAccess ?? 'licensed') === 'free_trial' &&
                      isValidDirectDownloadUrl(product.downloadUrl) ? (
                        <a
                          href={product.downloadUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[#00D4FF] px-3 text-xs font-semibold text-[#0A2540] hover:bg-[#00BFE6] whitespace-nowrap"
                        >
                          <Download className="w-3.5 h-3.5" />
                          {t.software.downloadBtn}
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setDownloadProduct(product)}
                          className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[#00D4FF] px-3 text-xs font-semibold text-[#0A2540] hover:bg-[#00BFE6] whitespace-nowrap"
                        >
                          <Download className="w-3.5 h-3.5" />
                          {t.software.getSoftware}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => openBookingModal(`${product.name} (Demo Request)`)}
                        className="h-9 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-xs font-semibold text-[#0A2540] hover:border-[#94A3B8] whitespace-nowrap"
                      >
                        {t.software.requestDemo}
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate(`/software/${product.slug}`)}
                        className="h-9 rounded-md bg-[#0A2540] px-3 text-xs font-semibold text-[#F8FAFC] hover:bg-[#0F172A] whitespace-nowrap"
                      >
                        {t.software.details}
                      </button>
                    </div>
                  </div>
                </SpotlightCard>
              </RevealBlock>
            );
          })}
        </div>
      </section>

      {/* SERVICES MATRIX */}
      <section className="mx-auto max-w-[1280px] px-4 sm:px-6">
        <RevealBlock className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between mb-10">
          <div className="space-y-2 max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0A2540]">
              {t.home.servicesTitle}
            </h2>
            <p className="text-sm sm:text-[15px] text-[#64748B]">{t.home.servicesDesc}</p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/services')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0A2540] hover:text-[#335C67] whitespace-nowrap shrink-0 underline decoration-[#00D4FF] decoration-2 underline-offset-4"
          >
            {t.home.viewAllServices}
            <ArrowRight className="w-4 h-4" />
          </button>
        </RevealBlock>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {store.services.map((srv, idx) => {
            const Icon = SERVICE_ICONS[srv.icon] ?? Code2;
            const title = language === 'sw' ? srv.titleSw : srv.titleEn;
            const tagline = language === 'sw' ? srv.taglineSw : srv.taglineEn;
            const isCreative = srv.id === 'srv-graphics';
            const waUrl = buildWhatsAppUrl({
              phone: store.settings.whatsappNumber,
              itemName: title,
              priceTzs: srv.startingPriceTzs,
              language,
              context: isCreative ? 'creative' : 'service',
            });
            return (
              <RevealBlock
                key={srv.id}
                delay={idx * 0.05}
                className={isCreative ? 'md:col-span-2 lg:col-span-2' : ''}
              >
                <SpotlightCard className="h-full p-6 flex flex-col justify-between gap-5 shadow-xs">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-semibold text-[#335C67] tabular-nums">
                        {srv.number}.
                      </span>
                      <Icon className={`w-5 h-5 ${isCreative ? 'text-[#00BFE6]' : 'text-[#94A3B8]'}`} />
                    </div>
                    <h3 className="text-lg font-bold text-[#0A2540]">{title}</h3>
                    <p className="text-sm text-[#64748B] leading-relaxed">{tagline}</p>
                    {srv.tools && srv.tools.length > 0 && (
                      <p className="font-mono text-[11px] font-semibold text-[#335C67]">
                        {t.services.toolsLabel}: {srv.tools.join(' · ')}
                      </p>
                    )}
                    {isCreative && (
                      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5 text-xs text-[#335C67] pt-1">
                        {(language === 'sw' ? srv.deliverablesSw : srv.deliverablesEn).map((d) => (
                          <li key={d} className="flex items-start gap-2">
                            <span className="text-[#00BFE6] font-bold mt-0.5">—</span>
                            <span>{d}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] pt-4">
                    <span className="font-mono text-xs font-semibold text-[#0A2540] tabular-nums">
                      {t.services.startingFrom} {formatTZS(srv.startingPriceTzs)}
                    </span>
                    <div className="flex items-center gap-3">
                      <a
                        href={waUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-800 whitespace-nowrap"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        {t.services.askWhatsApp}
                      </a>
                      <button
                        type="button"
                        onClick={() => openBookingModal(title)}
                        className="text-xs font-semibold text-[#0A2540] hover:text-[#335C67] underline decoration-[#00D4FF] decoration-2 underline-offset-4 whitespace-nowrap"
                      >
                        {isCreative ? t.services.bookCreative : t.home.requestService}
                      </button>
                    </div>
                  </div>
                </SpotlightCard>
              </RevealBlock>
            );
          })}
        </div>
      </section>

      {/* WHY MRDATA TECH */}
      <section className="border-y border-[#E2E8F0] bg-[#E2E8F0]/45 py-16">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
          <RevealBlock className="space-y-2 max-w-2xl mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0A2540]">
              {t.home.whyTitle}
            </h2>
            <p className="text-sm sm:text-[15px] text-[#64748B]">{t.home.whyDesc}</p>
          </RevealBlock>

          <div className="grid grid-cols-1 gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {t.home.whyItems.map((item, idx) => (
              <RevealBlock key={item.num} delay={idx * 0.04} className="space-y-2 border-t border-[#CBD5E1] pt-4">
                <p className="font-mono text-[11px] font-semibold text-[#335C67] tabular-nums">{item.num}</p>
                <h3 className="text-base font-bold text-[#0A2540]">{item.title}</h3>
                <p className="text-sm text-[#64748B] leading-relaxed">{item.desc}</p>
              </RevealBlock>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED PROJECTS PREVIEW */}
      <section className="mx-auto max-w-[1280px] px-4 sm:px-6">
        <RevealBlock className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between mb-10">
          <div className="space-y-2 max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0A2540]">
              {t.home.projectsTitle}
            </h2>
            <p className="text-sm sm:text-[15px] text-[#64748B]">{t.home.projectsDesc}</p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/portfolio')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0A2540] hover:text-[#335C67] whitespace-nowrap shrink-0 underline decoration-[#00D4FF] decoration-2 underline-offset-4"
          >
            {t.home.viewPortfolio}
            <ArrowRight className="w-4 h-4" />
          </button>
        </RevealBlock>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {store.projects.slice(0, 4).map((prj, idx) => (
            <RevealBlock key={prj.id} delay={idx * 0.04}>
              <div className="h-full rounded-xl border border-[#E2E8F0] bg-white p-6 flex flex-col justify-between gap-4 hover:border-[#94A3B8] transition-colors shadow-xs">
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-xs text-[#64748B]">
                    <StatusLabel status={prj.status} />
                    <span aria-hidden="true">·</span>
                    <span className="font-mono text-[11px] text-[#335C67]">{prj.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono text-[11px] tabular-nums">{prj.year}</span>
                  </div>
                  <h3 className="text-lg font-bold text-[#0A2540]">{prj.title}</h3>
                  <p className="text-sm text-[#64748B] leading-relaxed">
                    {language === 'sw' ? prj.summarySw : prj.summaryEn}
                  </p>
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-[#E2E8F0]">
                  <span className="font-mono text-[11px] text-[#64748B] truncate pr-4">
                    {prj.techStack.slice(0, 3).join(' · ')}
                  </span>
                  <button
                    type="button"
                    onClick={() => navigate('/portfolio')}
                    className="text-xs font-semibold text-[#0A2540] hover:text-[#335C67] underline decoration-[#00D4FF] decoration-2 underline-offset-4 whitespace-nowrap shrink-0"
                  >
                    {t.portfolio.inspectCase}
                  </button>
                </div>
              </div>
            </RevealBlock>
          ))}
        </div>
      </section>

      {/* FINAL CTA BAND — Dark Steel Blue high-contrast anchor */}
      <section className="mx-auto max-w-[1280px] px-4 sm:px-6">
        <RevealBlock>
          <div className="rounded-xl border border-[#1E293B] bg-[#0F172A] px-6 py-12 sm:px-12 sm:py-14 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-3 max-w-xl">
              <p className="font-mono text-xs font-semibold tracking-[0.15em] text-[#00D4FF]">
                {store.settings.tagline}
              </p>
              <h2 className="text-balance text-2xl sm:text-3xl font-bold tracking-tight text-[#F8FAFC]">
                {t.home.ctaTitle}
              </h2>
              <p className="text-sm text-[#94A3B8] leading-relaxed">{t.home.ctaDesc}</p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => navigate('/pricing')}
                className="inline-flex h-11 items-center gap-2 rounded-md bg-[#00D4FF] px-5 text-sm font-semibold text-[#0A2540] hover:bg-[#00BFE6] whitespace-nowrap"
              >
                {t.home.ctaPrimary}
                <ArrowRight className="w-4 h-4" />
              </button>
              <a
                href={generalWa}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center gap-2 rounded-md border border-[#334155] bg-[#1E293B]/60 px-5 text-sm font-semibold text-[#F8FAFC] hover:border-[#00D4FF]/60 whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4 text-[#00D4FF]" />
                {t.home.ctaSecondary}
              </a>
            </div>
          </div>
        </RevealBlock>
      </section>

      <SoftwareDownloadModal
        product={downloadProduct}
        onClose={() => setDownloadProduct(null)}
      />
    </div>
  );
};
