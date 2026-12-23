import React from 'react';
import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { buildWhatsAppUrl } from '../utils/commerce';

export const ContactPage: React.FC = () => {
  const { store, t, language, navigate } = useApp();
  const s = store.settings;

  const waUrl = buildWhatsAppUrl({
    phone: s.whatsappNumber,
    itemName: 'MRDATA TECH',
    language,
    context: 'general',
  });

  return (
    <div className="mx-auto max-w-[1280px] px-4 sm:px-6 py-14 space-y-12">
      <div className="max-w-2xl space-y-3">
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#0A2540]">
          {t.contact.title}
        </h1>
        <p className="text-sm sm:text-base text-[#64748B]">{t.contact.subtitle}</p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Editable Contact Details */}
        <div className="lg:col-span-7 rounded-xl border border-[#E2E8F0] bg-white p-6 sm:p-8 space-y-6 shadow-xs">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-4">
            <h2 className="text-lg font-bold text-[#0A2540]">{t.contact.detailsTitle}</h2>
            <button
              type="button"
              onClick={() => navigate('/admin')}
              className="text-xs font-semibold text-[#0A2540] hover:text-[#335C67] underline decoration-[#00D4FF] decoration-2 underline-offset-4"
            >
              Edit in Admin
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-xs text-[#64748B]">
                <Phone className="w-4 h-4 text-[#335C67]" />
                <span>Phone</span>
              </div>
              <p className="font-mono text-sm font-medium text-[#0A2540]">{s.phone}</p>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-xs text-[#64748B]">
                <MessageCircle className="w-4 h-4 text-emerald-700" />
                <span>WhatsApp</span>
              </div>
              <p className="font-mono text-sm font-medium text-[#0A2540]">{s.whatsappNumber}</p>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-xs text-[#64748B]">
                <Mail className="w-4 h-4 text-[#335C67]" />
                <span>Email</span>
              </div>
              <p className="text-sm font-medium text-[#0A2540] break-words">{s.email}</p>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-xs text-[#64748B]">
                <Clock className="w-4 h-4 text-[#94A3B8]" />
                <span>Hours</span>
              </div>
              <p className="text-sm font-medium text-[#0A2540]">
                {language === 'sw' ? s.businessHoursSw : s.businessHoursEn}
              </p>
            </div>
          </div>

          <div className="border-t border-[#E2E8F0] pt-5 space-y-1.5">
            <div className="flex items-center gap-2 text-xs text-[#64748B]">
              <MapPin className="w-4 h-4 text-[#94A3B8]" />
              <span>Location</span>
            </div>
            <p className="text-sm font-medium text-[#0A2540]">{s.location}</p>
            <p className="text-xs text-[#64748B] pt-1">{t.contact.quickNote}</p>
          </div>
        </div>

        {/* Dynamic WhatsApp Card — Dark Steel Blue contrast card */}
        <div className="lg:col-span-5 rounded-xl border border-[#1E293B] bg-[#0F172A] p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-3">
            <MessageCircle className="w-7 h-7 text-[#00D4FF]" />
            <h2 className="text-xl font-bold text-[#F8FAFC]">{t.contact.whatsappTitle}</h2>
            <p className="text-sm text-[#94A3B8] leading-relaxed">{t.contact.whatsappDesc}</p>
          </div>

          <div className="space-y-3">
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-11 w-full items-center justify-center gap-2 rounded-md bg-[#00D4FF] text-sm font-semibold text-[#0A2540] hover:bg-[#00BFE6] transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              {t.contact.openWhatsApp}
            </a>
            <button
              type="button"
              onClick={() => navigate('/pricing')}
              className="flex h-10 w-full items-center justify-center rounded-md border border-[#334155] bg-[#1E293B]/60 text-sm font-medium text-[#F8FAFC] hover:border-[#00D4FF]/60"
            >
              {t.nav.getQuote}
            </button>
            <button
              type="button"
              onClick={() => navigate('/support')}
              className="flex h-10 w-full items-center justify-center rounded-md border border-[#334155] bg-transparent text-sm font-medium text-[#CBD5E1] hover:text-[#F8FAFC]"
            >
              {t.support.ticketTitle}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
