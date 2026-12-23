import React from 'react';
import { useApp } from '../context/AppContext';
import { BrandMark } from './BrandMark';

export const Footer: React.FC = () => {
  const { navigate, t, store, language } = useApp();
  const s = store.settings;

  return (
    <footer className="border-t border-[#1E293B] bg-[#0F172A] text-[#F8FAFC] mt-24">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 py-14">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <BrandMark className="w-9 h-9" inverted />
              <span className="text-sm font-bold tracking-tight text-[#F8FAFC]">
                {s.brandName}
              </span>
            </div>
            <p className="font-mono text-[11px] font-medium tracking-wider text-[#00D4FF]">
              {s.tagline}
            </p>
            <p className="text-sm text-[#94A3B8] leading-relaxed max-w-xs">
              {t.footer.description}
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold text-[#F8FAFC] mb-4">{t.footer.navigation}</h3>
            <ul className="space-y-2.5 text-sm text-[#94A3B8]">
              <li>
                <button type="button" onClick={() => navigate('/about')} className="hover:text-[#00D4FF] transition-colors">
                  {t.nav.about}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/software')} className="hover:text-[#00D4FF] transition-colors">
                  {t.nav.software}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/downloads')} className="hover:text-[#00D4FF] transition-colors">
                  {t.nav.downloads}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/portfolio')} className="hover:text-[#00D4FF] transition-colors">
                  {t.nav.portfolio}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/pricing')} className="hover:text-[#00D4FF] transition-colors">
                  {t.nav.pricing}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/insights')} className="hover:text-[#00D4FF] transition-colors">
                  {t.nav.insights}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/support')} className="hover:text-[#00D4FF] transition-colors">
                  {t.nav.support}
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold text-[#F8FAFC] mb-4">{t.footer.capabilities}</h3>
            <ul className="space-y-2.5 text-sm text-[#94A3B8]">
              {store.services.map((srv) => (
                <li key={srv.id}>
                  <button
                    type="button"
                    onClick={() => navigate('/services')}
                    className="hover:text-[#00D4FF] transition-colors text-left"
                  >
                    {language === 'sw' ? srv.titleSw : srv.titleEn}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold text-[#F8FAFC] mb-4">{t.footer.contact}</h3>
            <div className="space-y-2.5 text-sm text-[#94A3B8]">
              <p className="font-mono text-xs text-[#E2E8F0]">{s.phone}</p>
              <p className="text-xs break-words text-[#CBD5E1]">{s.email}</p>
              <p className="text-xs leading-relaxed">{s.location}</p>
              <p className="text-xs">{language === 'sw' ? s.businessHoursSw : s.businessHoursEn}</p>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-[#1E293B] pt-6 sm:flex-row sm:items-center sm:justify-between text-xs text-[#94A3B8]">
          <p>
            © {new Date().getFullYear()} {s.brandName}. {t.footer.rights}
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <button type="button" onClick={() => navigate('/track')} className="hover:text-[#00D4FF] transition-colors">
              {t.track.linkLabel}
            </button>
            <button type="button" onClick={() => navigate('/customer/login')} className="hover:text-[#00D4FF] transition-colors">
              {t.nav.portal}
            </button>
            <button type="button" onClick={() => navigate('/contact')} className="hover:text-[#00D4FF] transition-colors">
              {t.nav.contact}
            </button>
            <button type="button" onClick={() => navigate('/admin')} className="hover:text-[#00D4FF] transition-colors">
              {t.nav.admin}
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
