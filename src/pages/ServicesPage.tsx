import React from 'react';
import { Code2, Headset, MessageCircle, Palette, Server, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { RevealBlock, SpotlightCard } from '../components/MotionPrimitives';
import { buildWhatsAppUrl, formatTZS } from '../utils/commerce';

const ICONS = {
  code: Code2,
  headset: Headset,
  shield: ShieldCheck,
  server: Server,
  palette: Palette,
};

export const ServicesPage: React.FC = () => {
  const { store, t, language, openBookingModal } = useApp();

  return (
    <div className="mx-auto max-w-[1280px] px-4 sm:px-6 py-14 space-y-12">
      <div className="max-w-2xl space-y-3">
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#0A2540]">
          {t.services.title}
        </h1>
        <p className="text-sm sm:text-base text-[#64748B]">{t.services.subtitle}</p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {store.services.map((srv, idx) => {
          const Icon = ICONS[srv.icon] ?? Code2;
          const isCreative = srv.id === 'srv-graphics';
          const title = language === 'sw' ? srv.titleSw : srv.titleEn;
          const tagline = language === 'sw' ? srv.taglineSw : srv.taglineEn;
          const desc = language === 'sw' ? srv.descriptionSw : srv.descriptionEn;
          const deliverables = language === 'sw' ? srv.deliverablesSw : srv.deliverablesEn;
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
              className={isCreative ? 'lg:col-span-2' : ''}
            >
              <SpotlightCard className="h-full p-6 sm:p-7 flex flex-col justify-between gap-6 shadow-xs">
                <div className="space-y-5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-semibold text-[#335C67] tabular-nums">
                      {srv.number}.
                    </span>
                    <Icon className={`w-5 h-5 ${isCreative ? 'text-[#00BFE6]' : 'text-[#94A3B8]'}`} />
                  </div>

                  <div className="space-y-2">
                    <h2 className="text-xl font-bold text-[#0A2540]">{title}</h2>
                    <p className="text-sm font-medium text-[#335C67]">{tagline}</p>
                    <p className="text-sm text-[#64748B] leading-relaxed">{desc}</p>
                    {srv.tools && srv.tools.length > 0 && (
                      <p className="font-mono text-xs font-semibold text-[#0A2540] pt-1">
                        {t.services.toolsLabel}:{' '}
                        <span className="text-[#335C67]">{srv.tools.join(' · ')}</span>
                      </p>
                    )}
                  </div>

                  <div className="border-t border-[#E2E8F0] pt-4 space-y-2.5">
                    <h3 className="text-xs font-semibold text-[#335C67]">
                      {t.services.deliverables}
                    </h3>
                    <ul className={`text-sm text-[#64748B] ${isCreative ? 'grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5' : 'space-y-2'}`}>
                      {deliverables.map((item) => (
                        <li key={item} className="flex items-start gap-2.5">
                          <span className="font-mono font-bold text-[#00BFE6]">—</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="border-t border-[#E2E8F0] pt-5 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="text-[11px] text-[#64748B]">{t.services.startingFrom}</p>
                    <p className="font-mono text-base font-bold text-[#0A2540] tabular-nums">
                      {formatTZS(srv.startingPriceTzs)}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-xs font-semibold text-[#0A2540] hover:border-[#94A3B8] whitespace-nowrap"
                    >
                      <MessageCircle className="w-3.5 h-3.5 text-emerald-700" />
                      {t.services.askWhatsApp}
                    </a>
                    <button
                      type="button"
                      onClick={() => openBookingModal(title)}
                      className="h-9 rounded-md bg-[#00D4FF] px-4 text-xs font-semibold text-[#0A2540] hover:bg-[#00BFE6] whitespace-nowrap"
                    >
                      {isCreative ? t.services.bookCreative : t.services.bookService}
                    </button>
                  </div>
                </div>
              </SpotlightCard>
            </RevealBlock>
          );
        })}
      </div>
    </div>
  );
};
