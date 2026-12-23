import React from 'react';
import { Lock, Search, Wrench } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BrandMark } from './BrandMark';

export const MaintenanceScreen: React.FC = () => {
  const { t, navigate, store } = useApp();

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] px-4 py-16">
      <div className="w-full max-w-lg rounded-2xl border border-[#E2E8F0] bg-white p-8 sm:p-10 text-center space-y-6 shadow-sm">
        <div className="flex justify-center">
          <BrandMark className="w-16 h-16" />
        </div>
        <div className="inline-flex items-center gap-2 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 text-xs font-semibold text-[#335C67]">
          <Wrench className="w-3.5 h-3.5 text-[#00D4FF]" />
          <span>{store.settings.brandName}</span>
        </div>
        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0A2540]">
            {t.maintenance.title}
          </h1>
          <p className="text-sm text-[#64748B] leading-relaxed">
            {t.maintenance.subtitle}
          </p>
        </div>

        <div className="border-t border-[#E2E8F0] pt-5 space-y-3">
          <p className="text-xs text-[#64748B]">{t.maintenance.trackHint}</p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => navigate('/track')}
              className="inline-flex h-10 items-center gap-2 rounded-md bg-[#00D4FF] px-4 text-xs font-semibold text-[#0A2540] hover:bg-[#00BFE6]"
            >
              <Search className="w-3.5 h-3.5" />
              {t.maintenance.trackBtn}
            </button>
            <button
              type="button"
              onClick={() => navigate('/admin')}
              className="inline-flex h-10 items-center gap-2 rounded-md border border-[#E2E8F0] bg-white px-4 text-xs font-semibold text-[#0A2540] hover:border-[#94A3B8]"
            >
              <Lock className="w-3.5 h-3.5 text-[#335C67]" />
              {t.maintenance.adminBtn}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
