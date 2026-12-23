import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Download,
  ExternalLink,
  HardDrive,
  KeyRound,
  MessageCircle,
  Monitor,
  ShoppingBag,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { SoftwareProduct } from '../types';
import {
  buildWhatsAppUrl,
  formatTZS,
  isValidDirectDownloadUrl,
} from '../utils/commerce';
import { EASE_ENGINEERING } from './MotionPrimitives';
import { SoftwareCoverPreview } from './SoftwareCoverPreview';

interface SoftwareDownloadModalProps {
  product: SoftwareProduct | null;
  onClose: () => void;
}

export const SoftwareDownloadModal: React.FC<SoftwareDownloadModalProps> = ({
  product,
  onClose,
}) => {
  const { store, language, t, addToCart, navigate, currentCustomer } = useApp();

  if (!product) return null;

  const title = language === 'sw' ? product.nameSw : product.name;
  const releaseNotes =
    (language === 'sw' ? product.releaseNotesSw : product.releaseNotesEn) ||
    (language === 'sw' ? product.summarySw : product.summaryEn);
  const platform = product.platform || product.connectivity;
  const fileSize = product.fileSizeLabel || '—';
  const accessMode = product.downloadAccess ?? 'licensed';
  const isLicensed = accessMode === 'licensed';
  const hasDirectUrl = isValidDirectDownloadUrl(product.downloadUrl);
  const baseTier = product.tiers[0];

  const waLicenseUrl = buildWhatsAppUrl({
    phone: store.settings.whatsappNumber,
    itemName: title,
    tierLabel: baseTier ? (language === 'sw' ? baseTier.labelSw : baseTier.labelEn) : undefined,
    priceTzs: baseTier?.priceTzs,
    language,
    context: 'license',
  });

  const handleBuyLicense = () => {
    if (!baseTier) {
      onClose();
      navigate(`/software/${product.slug}`);
      return;
    }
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
    onClose();
  };

  return (
    <AnimatePresence>
      {product && (
        <motion.div
          key="download-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-[#0F172A]/45 backdrop-blur-xs"
        />
      )}
      {product && (
        <div
          key="download-dialog-wrapper"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.24, ease: EASE_ENGINEERING }}
            role="dialog"
            aria-modal="true"
            aria-label={`${title} — ${t.software.getSoftware}`}
            className="pointer-events-auto w-full max-w-xl rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-2xl max-h-[92vh] overflow-y-auto space-y-3.5"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#E2E8F0] pb-3">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
                  <span className="font-semibold text-[#335C67]">{product.version}</span>
                  <span aria-hidden="true" className="text-[#CBD5E1]">·</span>
                  <span
                    className={
                      isLicensed ? 'font-semibold text-amber-700' : 'font-semibold text-emerald-700'
                    }
                  >
                    {isLicensed ? t.software.licensedEdition : t.software.freeTrial}
                  </span>
                </div>
                <h2 className="text-lg font-bold text-[#0A2540]">{title}</h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close download modal"
                className="rounded-md border border-[#E2E8F0] bg-[#F8FAFC] p-1.5 text-[#64748B] hover:text-[#0A2540]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <SoftwareCoverPreview product={product} compact alt={`${title} preview`} />

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-2.5 flex items-center gap-2.5">
                <Monitor className="w-4 h-4 text-[#335C67] shrink-0" />
                <div className="min-w-0">
                  <p className="text-[11px] text-[#64748B]">{t.software.platform}</p>
                  <p className="font-mono font-semibold text-[#0A2540] truncate">{platform}</p>
                </div>
              </div>
              <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-2.5 flex items-center gap-2.5">
                <HardDrive className="w-4 h-4 text-[#335C67] shrink-0" />
                <div className="min-w-0">
                  <p className="text-[11px] text-[#64748B]">{t.software.fileSize}</p>
                  <p className="font-mono font-semibold text-[#0A2540]">{fileSize}</p>
                </div>
              </div>
            </div>

            <div className="space-y-1">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-[#335C67]">
                {t.software.releaseNotes}
              </h3>
              <p className="text-xs sm:text-sm text-[#64748B] leading-relaxed">{releaseNotes}</p>
            </div>

            <div
              className={`rounded-lg border p-3 space-y-1.5 ${
                isLicensed
                  ? 'border-amber-200 bg-amber-50/70'
                  : hasDirectUrl
                  ? 'border-emerald-200 bg-emerald-50/70'
                  : 'border-[#E2E8F0] bg-[#F8FAFC]'
              }`}
            >
              <div className="flex items-center gap-2 text-xs font-semibold text-[#0A2540]">
                {isLicensed ? (
                  <KeyRound className="w-4 h-4 text-amber-700 shrink-0" />
                ) : (
                  <Download className="w-4 h-4 text-[#335C67] shrink-0" />
                )}
                <span>{t.software.installerInstructions}</span>
              </div>
              <p className="text-xs text-[#335C67] leading-relaxed">
                {isLicensed
                  ? t.software.licensedModalNote
                  : hasDirectUrl
                  ? t.software.directDownloadReady
                  : t.software.noUrlConfigured}
              </p>
              {isLicensed && baseTier && (
                <p className="font-mono text-xs font-bold text-[#0A2540] tabular-nums pt-0.5">
                  {language === 'sw' ? baseTier.labelSw : baseTier.labelEn}: {formatTZS(baseTier.priceTzs)}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-2">
              {!isLicensed && hasDirectUrl && (
                <a
                  href={product.downloadUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-md bg-[#00D4FF] text-sm font-semibold text-[#0A2540] hover:bg-[#00BFE6] transition-colors"
                >
                  <Download className="w-4 h-4" />
                  {t.software.startDownload}
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}

              {isLicensed && (
                <button
                  type="button"
                  onClick={handleBuyLicense}
                  className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-md bg-[#00D4FF] text-sm font-semibold text-[#0A2540] hover:bg-[#00BFE6] transition-colors"
                >
                  <ShoppingBag className="w-4 h-4" />
                  {t.software.buyLicense}
                </button>
              )}

              <a
                href={waLicenseUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-md border border-emerald-300 bg-emerald-50 text-sm font-semibold text-emerald-800 hover:bg-emerald-100 transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                {isLicensed ? t.software.getKeyWhatsApp : t.software.askWhatsApp}
              </a>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E2E8F0] text-xs">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    navigate(currentCustomer ? '/customer/downloads' : '/customer/login');
                  }}
                  className="font-semibold text-[#335C67] hover:text-[#0A2540] inline-flex items-center gap-1"
                >
                  {t.software.openCustomerDownloads}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    navigate(`/software/${product.slug}`);
                  }}
                  className="font-semibold text-[#0A2540] underline decoration-[#00D4FF] decoration-2 underline-offset-4"
                >
                  {t.software.details}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
