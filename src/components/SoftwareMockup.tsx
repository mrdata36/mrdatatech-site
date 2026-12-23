import React from 'react';

interface SoftwareMockupProps {
  variant: 'pharmacy' | 'school' | 'business';
  compact?: boolean;
}

/**
 * Pure React/CSS light-theme engineering interface preview mockups.
 */
export const SoftwareMockup: React.FC<SoftwareMockupProps> = ({ variant, compact = false }) => {
  if (variant === 'pharmacy') {
    const rows = [
      { drug: 'Amoxicillin 500mg', batch: 'BT-2410', exp: '14 days', qty: '42', status: 'FEFO Next', cls: 'text-amber-700' },
      { drug: 'Paracetamol 500mg', batch: 'BT-2502', exp: '185 days', qty: '210', status: 'In Stock', cls: 'text-emerald-700' },
      { drug: 'Artemether/Lum.', batch: 'BT-2488', exp: '48 days', qty: '64', status: 'Monitor', cls: 'text-sky-700' },
      { drug: 'ORS Sachet Pack', batch: 'BT-2519', exp: '310 days', qty: '140', status: 'In Stock', cls: 'text-emerald-700' },
    ];
    return (
      <div className={`rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] overflow-hidden text-left ${compact ? 'min-h-[242px] flex flex-col' : ''}`}>
        <div className="flex items-center justify-between px-3.5 py-2.5 border-b border-[#E2E8F0] bg-[#0F172A]">
          <span className="font-mono text-[10px] text-[#E2E8F0]">Pharmacy POS · FEFO Queue (Preview)</span>
          <span className="font-mono text-[10px] text-[#00D4FF]">Offline Ready</span>
        </div>
        <div className={compact ? 'p-3 flex-1 flex flex-col justify-between' : 'p-4'}>
          <div className="grid grid-cols-3 gap-2 mb-3">
            <div className="rounded-md bg-white p-2 border border-[#E2E8F0]">
              <p className="text-[10px] text-[#64748B]">Counter Queue</p>
              <p className="font-mono text-xs font-semibold text-[#0A2540] tabular-nums mt-0.5">Barcode On</p>
            </div>
            <div className="rounded-md bg-white p-2 border border-[#E2E8F0]">
              <p className="text-[10px] text-[#64748B]">Expiring &lt;30d</p>
              <p className="font-mono text-xs font-semibold text-amber-700 tabular-nums mt-0.5">1 batch</p>
            </div>
            <div className="rounded-md bg-white p-2 border border-[#E2E8F0]">
              <p className="text-[10px] text-[#64748B]">Local Backup</p>
              <p className="font-mono text-xs font-semibold text-[#335C67] tabular-nums mt-0.5">Scheduled</p>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-[11px] font-mono">
              <thead>
                <tr className="text-[#64748B] border-b border-[#E2E8F0]">
                  <th className="py-1.5 text-left font-medium">Item</th>
                  <th className="py-1.5 text-left font-medium">Batch</th>
                  {!compact && <th className="py-1.5 text-right font-medium">Expiry</th>}
                  <th className="py-1.5 text-right font-medium">Qty</th>
                  <th className="py-1.5 text-right font-medium">State</th>
                </tr>
              </thead>
              <tbody>
                {(compact ? rows.slice(0, 3) : rows).map((r) => (
                  <tr key={r.batch} className="border-b border-[#E2E8F0]/80 last:border-0">
                    <td className="py-1.5 text-[#0A2540] font-sans font-medium whitespace-nowrap pr-2">{r.drug}</td>
                    <td className="py-1.5 text-[#64748B] tabular-nums">{r.batch}</td>
                    {!compact && <td className="py-1.5 text-right text-[#64748B] tabular-nums">{r.exp}</td>}
                    <td className="py-1.5 text-right text-[#0A2540] tabular-nums">{r.qty}</td>
                    <td className={`py-1.5 text-right whitespace-nowrap pl-2 font-medium ${r.cls}`}>{r.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'school') {
    const students = [
      { id: 'ADM-0142', name: 'Form II · Stream A', fee: 'Paid', avg: '78%', grade: 'A' },
      { id: 'ADM-0143', name: 'Form III · Stream B', fee: 'Partial', avg: '64%', grade: 'B' },
      { id: 'ADM-0144', name: 'Form I · Stream A', fee: 'Paid', avg: '71%', grade: 'B+' },
      { id: 'ADM-0145', name: 'Form IV · Stream C', fee: 'Balance Due', avg: '59%', grade: 'C+' },
    ];
    return (
      <div className={`rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] overflow-hidden text-left ${compact ? 'min-h-[242px] flex flex-col' : ''}`}>
        <div className="flex items-center justify-between px-3.5 py-2.5 border-b border-[#E2E8F0] bg-[#0F172A]">
          <span className="font-mono text-[10px] text-[#E2E8F0]">School Ledger · Academic & Fees (Preview)</span>
          <span className="font-mono text-[10px] text-[#00D4FF]">Term View</span>
        </div>
        <div className={compact ? 'p-3 flex-1 flex flex-col justify-between' : 'p-4'}>
          <div className="grid grid-cols-3 gap-2 mb-3">
            <div className="rounded-md bg-white p-2 border border-[#E2E8F0]">
              <p className="text-[10px] text-[#64748B]">Modules</p>
              <p className="font-mono text-xs font-semibold text-[#0A2540] mt-0.5">4 Active</p>
            </div>
            <div className="rounded-md bg-white p-2 border border-[#E2E8F0]">
              <p className="text-[10px] text-[#64748B]">Receipts</p>
              <p className="font-mono text-xs font-semibold text-emerald-700 mt-0.5">Printable</p>
            </div>
            <div className="rounded-md bg-white p-2 border border-[#E2E8F0]">
              <p className="text-[10px] text-[#64748B]">Reports</p>
              <p className="font-mono text-xs font-semibold text-[#335C67] mt-0.5">PDF Ready</p>
            </div>
          </div>
          <table className="w-full text-[11px] font-mono">
            <thead>
              <tr className="text-[#64748B] border-b border-[#E2E8F0]">
                <th className="py-1.5 text-left font-medium">Admission</th>
                <th className="py-1.5 text-left font-medium">Class</th>
                <th className="py-1.5 text-right font-medium">Avg</th>
                <th className="py-1.5 text-right font-medium">Fees</th>
              </tr>
            </thead>
            <tbody>
              {(compact ? students.slice(0, 3) : students).map((s) => (
                <tr key={s.id} className="border-b border-[#E2E8F0]/80 last:border-0">
                  <td className="py-1.5 text-[#0A2540] font-medium tabular-nums">{s.id}</td>
                  <td className="py-1.5 text-[#64748B] font-sans whitespace-nowrap">{s.name}</td>
                  <td className="py-1.5 text-right text-[#0A2540] tabular-nums">{s.avg}</td>
                  <td
                    className={`py-1.5 text-right whitespace-nowrap pl-2 font-medium ${
                      s.fee === 'Paid' ? 'text-emerald-700' : s.fee === 'Partial' ? 'text-amber-700' : 'text-rose-700'
                    }`}
                  >
                    {s.fee}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  // Business variant
  const entries = [
    { item: 'Inventory Ledger', detail: 'Multi-unit stock', value: 'Active', cls: 'text-emerald-700' },
    { item: 'Daily Sales & Credit', detail: 'Cash / Mobile / Credit', value: 'Reconciled', cls: 'text-sky-700' },
    { item: 'Operating Expenses', detail: 'Rent · Power · Staff', value: 'Categorized', cls: 'text-[#335C67]' },
    { item: 'P&L Summary', detail: 'Gross & Net Margin', value: 'Exportable', cls: 'text-[#0A2540]' },
  ];
  return (
    <div className={`rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] overflow-hidden text-left ${compact ? 'min-h-[242px] flex flex-col' : ''}`}>
      <div className="flex items-center justify-between px-3.5 py-2.5 border-b border-[#E2E8F0] bg-[#0F172A]">
        <span className="font-mono text-[10px] text-[#E2E8F0]">Business Operations · Cashflow (Preview)</span>
        <span className="font-mono text-[10px] text-[#00D4FF]">TZS Ledger</span>
      </div>
      <div className={compact ? 'p-3 flex-1 flex flex-col justify-between' : 'p-4'}>
        <div className="grid grid-cols-12 gap-1.5 items-end h-14 mb-3 px-1 border-b border-[#E2E8F0] pb-2">
          {[35, 52, 44, 68, 58, 76, 62, 84, 70, 88, 79, 92].map((h, idx) => (
            <div
              key={idx}
              className="rounded-t-[2px]"
              style={{
                height: `${h}%`,
                backgroundColor: idx >= 9 ? '#00D4FF' : idx >= 6 ? '#0A2540' : '#CBD5E1',
              }}
            />
          ))}
        </div>
        <div className="space-y-1.5">
          {(compact ? entries.slice(0, 3) : entries).map((e) => (
            <div
              key={e.item}
              className="flex items-center justify-between text-[11px] py-1 border-b border-[#E2E8F0]/80 last:border-0"
            >
              <div>
                <span className="font-medium text-[#0A2540]">{e.item}</span>
                {!compact && <span className="text-[#64748B] ml-2">· {e.detail}</span>}
              </div>
              <span className={`font-mono font-medium ${e.cls}`}>{e.value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
