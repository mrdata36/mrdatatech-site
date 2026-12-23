import React, { useState } from 'react';
import { CheckCircle2, Clock, FileText, Printer, Search, XCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { storeService, type LookupResult } from '../services/store';
import { formatDateShort, formatTZS } from '../utils/commerce';
import { StatusLabel } from '../components/MotionPrimitives';
import { InvoiceModal } from '../components/InvoiceModal';
import type { OrderRecord } from '../types';

export const TrackPage: React.FC = () => {
  const { store, t, language } = useApp();
  const [query, setQuery] = useState('');
  const [searched, setSearched] = useState(false);
  const [result, setResult] = useState<LookupResult>(null);
  const [invoiceOrder, setInvoiceOrder] = useState<OrderRecord | null>(null);

  const runLookup = (id: string) => {
    setQuery(id);
    setSearched(true);
    setResult(storeService.lookupById(store, id));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runLookup(query);
  };

  const sampleIds = [
    store.orders[0]?.id,
    store.quotes[0]?.id,
    store.tickets[0]?.id,
  ].filter(Boolean) as string[];

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-14 space-y-10">
      <div className="space-y-3 text-center">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-widest text-[#335C67]">
          ORD · QTE · TKT
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#0A2540]">
          {t.track.title}
        </h1>
        <p className="text-sm sm:text-base text-[#64748B] max-w-xl mx-auto">
          {t.track.subtitle}
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-[#E2E8F0] bg-white p-5 sm:p-6 space-y-4 shadow-xs"
      >
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.track.placeholder}
              aria-label={t.track.title}
              className="h-11 w-full rounded-md border border-[#E2E8F0] bg-[#F8FAFC] pl-9 pr-3 font-mono text-sm uppercase text-[#0A2540] placeholder:normal-case placeholder:font-sans placeholder:text-[#94A3B8] focus:bg-white focus:border-[#00D4FF] focus:outline-none focus:ring-2 focus:ring-[#00D4FF]/20"
            />
          </div>
          <button
            type="submit"
            className="h-11 rounded-md bg-[#00D4FF] px-6 text-sm font-semibold text-[#0A2540] hover:bg-[#00BFE6] whitespace-nowrap"
          >
            {t.track.button}
          </button>
        </div>

        {sampleIds.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B]">
            <span>{t.track.hint}</span>
            {sampleIds.map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => runLookup(id)}
                className="rounded border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#0A2540] hover:border-[#00D4FF]"
              >
                {id}
              </button>
            ))}
          </div>
        )}
      </form>

      {searched && !result && (
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-8 text-center space-y-2 shadow-xs">
          <XCircle className="w-7 h-7 text-[#94A3B8] mx-auto" />
          <p className="text-sm font-medium text-[#0A2540]">{t.track.notFound}</p>
        </div>
      )}

      {result && result.kind === 'order' && (
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-6 shadow-xs">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E2E8F0] pb-4">
            <div>
              <p className="font-mono text-xs font-semibold text-[#335C67]">{result.record.id}</p>
              <h2 className="text-lg font-bold text-[#0A2540] mt-0.5">{result.record.businessName}</h2>
              <p className="text-xs text-[#64748B]">
                {result.record.paymentMethod} · {result.record.transactionRef}
              </p>
            </div>
            <div className="text-right space-y-1">
              <p className="font-mono text-base font-bold text-[#0A2540] tabular-nums">
                {formatTZS(result.record.totalTzs)}
              </p>
              <StatusLabel status={result.record.status} />
            </div>
          </div>

          {result.record.rejectionReason && (
            <div className="rounded-lg border border-rose-300 bg-rose-50 px-4 py-3 text-xs text-rose-800">
              <span className="font-semibold">{t.invoice.rejectionReason}: </span>
              {result.record.rejectionReason}
            </div>
          )}

          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wide text-[#335C67]">
              {t.track.timelineTitle}
            </h3>
            <ol className="relative border-l-2 border-[#E2E8F0] pl-5 space-y-4">
              {(result.record.timeline && result.record.timeline.length > 0
                ? result.record.timeline
                : [
                    {
                      status: result.record.status,
                      timestamp: result.record.createdAt,
                      note: `Order recorded with status ${result.record.status}.`,
                    },
                  ]
              ).map((entry, idx) => (
                <li key={`${entry.status}-${idx}`} className="relative">
                  <span className="absolute -left-[27px] top-0.5 flex h-3.5 w-3.5 items-center justify-center rounded-full border-2 border-[#00D4FF] bg-white" />
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <StatusLabel status={entry.status} />
                    <span className="font-mono text-[11px] text-[#64748B]">
                      {formatDateShort(entry.timestamp, language)}
                    </span>
                  </div>
                  {entry.note && <p className="text-xs text-[#64748B] mt-0.5">{entry.note}</p>}
                </li>
              ))}
            </ol>
          </div>

          <div className="flex items-center justify-between border-t border-[#E2E8F0] pt-4">
            <p className="text-xs text-[#64748B]">
              {result.record.items.map((i) => `${i.productName} (${i.tierLabel})`).join(', ')}
            </p>
            <button
              type="button"
              onClick={() => setInvoiceOrder(result.record)}
              className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-xs font-semibold text-[#0A2540] hover:border-[#00D4FF]"
            >
              <Printer className="w-3.5 h-3.5 text-[#335C67]" />
              {t.cart.viewInvoice}
            </button>
          </div>
        </div>
      )}

      {result && result.kind === 'quote' && (
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-4 shadow-xs">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E2E8F0] pb-4">
            <div className="flex items-start gap-3">
              <FileText className="w-5 h-5 text-[#335C67] mt-0.5" />
              <div>
                <p className="font-mono text-xs font-semibold text-[#335C67]">{result.record.id}</p>
                <h2 className="text-lg font-bold text-[#0A2540]">{result.record.businessName}</h2>
                <p className="text-xs text-[#64748B]">{result.record.service} · {result.record.budgetRange}</p>
              </div>
            </div>
            <StatusLabel status={result.record.status} />
          </div>
          <p className="text-sm text-[#335C67]">{result.record.description}</p>
          <p className="text-xs text-[#64748B] font-mono">
            {formatDateShort(result.record.createdAt, language)}
          </p>
        </div>
      )}

      {result && result.kind === 'ticket' && (
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-4 shadow-xs">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E2E8F0] pb-4">
            <div className="flex items-start gap-3">
              {result.record.status === 'Resolved' ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-700 mt-0.5" />
              ) : (
                <Clock className="w-5 h-5 text-amber-700 mt-0.5" />
              )}
              <div>
                <p className="font-mono text-xs font-semibold text-[#335C67]">{result.record.id}</p>
                <h2 className="text-lg font-bold text-[#0A2540]">{result.record.subject}</h2>
                <p className="text-xs text-[#64748B]">{result.record.productOrService}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <StatusLabel status={result.record.priority} />
              <span aria-hidden="true" className="text-[#94A3B8]">·</span>
              <StatusLabel status={result.record.status} />
            </div>
          </div>
          <p className="text-sm text-[#335C67]">{result.record.message}</p>
          {result.record.resolutionNote && (
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-900">
              {result.record.resolutionNote}
            </div>
          )}
        </div>
      )}

      <InvoiceModal order={invoiceOrder} onClose={() => setInvoiceOrder(null)} />
    </div>
  );
};
