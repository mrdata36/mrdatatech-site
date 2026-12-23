import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Printer, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { OrderRecord } from '../types';
import { formatDateShort, formatTZS } from '../utils/commerce';
import { BrandMark } from './BrandMark';
import { EASE_ENGINEERING, StatusLabel } from './MotionPrimitives';

interface InvoiceModalProps {
  order: OrderRecord | null;
  onClose: () => void;
}

export const InvoiceModal: React.FC<InvoiceModalProps> = ({ order, onClose }) => {
  const { store, t, language } = useApp();
  const s = store.settings;

  const paymentInstructionFor = (method: OrderRecord['paymentMethod']) => {
    switch (method) {
      case 'M-Pesa':
        return s.mpesaPaybill;
      case 'Tigo Pesa / Mixx by Yas':
        return s.tigoPaybill;
      case 'Airtel Money':
        return s.airtelPaybill;
      case 'Bank Transfer':
        return s.bankDetails;
    }
  };

  return (
    <AnimatePresence>
      {order && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={t.invoice.title}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="print:hidden fixed inset-0 bg-[#0F172A]/55 backdrop-blur-xs"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.24, ease: EASE_ENGINEERING }}
            className="relative z-10 flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-[#E2E8F0] bg-white shadow-2xl"
          >
            {/* Non-printable toolbar */}
            <div className="print:hidden flex items-center justify-between border-b border-[#E2E8F0] bg-[#F8FAFC] px-5 py-3">
              <p className="text-xs font-semibold text-[#0A2540]">{t.invoice.title}</p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex h-8 items-center gap-1.5 rounded-md bg-[#00D4FF] px-3 text-xs font-semibold text-[#0A2540] hover:bg-[#00BFE6]"
                >
                  <Printer className="w-3.5 h-3.5" />
                  {t.invoice.printBtn}
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label={t.invoice.closeBtn}
                  className="flex h-8 w-8 items-center justify-center rounded-md border border-[#E2E8F0] bg-white text-[#64748B] hover:text-[#0A2540]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Printable surface */}
            <div className="printable-invoice overflow-y-auto p-6 sm:p-8 space-y-6 bg-white text-[#0A2540]">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E2E8F0] pb-5">
                <div className="flex items-center gap-3">
                  <BrandMark className="w-11 h-11 shrink-0" />
                  <div>
                    <h2 className="text-lg font-bold tracking-tight text-[#0A2540]">
                      {s.brandName}
                    </h2>
                    <p className="font-mono text-[10px] font-semibold tracking-wider text-[#335C67]">
                      {s.tagline}
                    </p>
                    <p className="text-[11px] text-[#64748B] mt-0.5">{s.email}</p>
                    <p className="text-[11px] text-[#64748B]">{s.phone}</p>
                  </div>
                </div>
                <div className="text-right space-y-1">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#335C67]">
                    {t.invoice.title}
                  </p>
                  <p className="font-mono text-base font-bold text-[#0A2540]">{order.id}</p>
                  <p className="text-xs text-[#64748B]">
                    {formatDateShort(order.createdAt, language)}
                  </p>
                  <div className="inline-block rounded border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-0.5">
                    <StatusLabel status={order.status} />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
                <div className="space-y-1">
                  <p className="font-semibold uppercase tracking-wide text-[#64748B]">
                    {t.invoice.billedTo}
                  </p>
                  <p className="text-sm font-bold text-[#0A2540]">{order.businessName}</p>
                  <p className="text-[#335C67]">{order.customerName}</p>
                  <p className="text-[#64748B]">{order.email}</p>
                  <p className="text-[#64748B] font-mono">{order.phone}</p>
                </div>
                <div className="space-y-1 sm:text-right">
                  <p className="font-semibold uppercase tracking-wide text-[#64748B]">
                    {t.invoice.paymentMethod}
                  </p>
                  <p className="text-sm font-semibold text-[#0A2540]">{order.paymentMethod}</p>
                  <p className="text-[#64748B] mt-2">{t.invoice.txRef}</p>
                  <p className="font-mono text-sm font-bold text-[#0A2540]">
                    {order.transactionRef}
                  </p>
                </div>
              </div>

              {order.status === 'Rejected' && order.rejectionReason && (
                <div className="rounded-lg border border-rose-300 bg-rose-50 px-4 py-3 text-xs text-rose-800">
                  <span className="font-semibold">{t.invoice.rejectionReason}: </span>
                  {order.rejectionReason}
                </div>
              )}

              <div className="overflow-x-auto rounded-lg border border-[#E2E8F0]">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-left text-[#335C67]">
                      <th className="px-4 py-2.5 font-semibold">{t.invoice.item}</th>
                      <th className="px-3 py-2.5 font-semibold text-center">{t.invoice.qty}</th>
                      <th className="px-4 py-2.5 font-semibold text-right">{t.invoice.amount}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {order.items.map((item) => {
                      const lineUnit =
                        item.unitPriceTzs +
                        (item.includeAnnualSupport ? item.annualSupportTzs : 0);
                      const lineTotal = lineUnit * item.quantity;
                      return (
                        <tr key={`${item.productId}-${item.tierKey}`}>
                          <td className="px-4 py-3">
                            <p className="font-semibold text-[#0A2540]">{item.productName}</p>
                            <p className="text-[11px] text-[#64748B]">
                              {item.tierLabel}
                              {item.includeAnnualSupport
                                ? ` + ${t.cart.annualSupportAddon} (${formatTZS(item.annualSupportTzs)})`
                                : ''}
                            </p>
                          </td>
                          <td className="px-3 py-3 text-center font-mono tabular-nums">
                            {item.quantity}
                          </td>
                          <td className="px-4 py-3 text-right font-mono font-semibold tabular-nums">
                            {formatTZS(lineTotal)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                  <tfoot>
                    <tr className="border-t-2 border-[#0A2540] bg-[#F8FAFC]">
                      <td colSpan={2} className="px-4 py-3 text-right text-sm font-bold text-[#0A2540]">
                        {t.invoice.total}
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-base font-bold text-[#0A2540] tabular-nums">
                        {formatTZS(order.totalTzs)}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>

              <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-4 space-y-1 text-xs">
                <p className="font-semibold text-[#335C67]">{t.invoice.instructions}</p>
                <p className="font-mono text-[#0A2540] break-words">
                  {paymentInstructionFor(order.paymentMethod)}
                </p>
              </div>

              <div className="border-t border-[#E2E8F0] pt-4 text-[11px] text-[#64748B] flex flex-wrap items-center justify-between gap-2">
                <span>{t.invoice.note}</span>
                <span className="font-mono text-[#335C67]">{s.location}</span>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
