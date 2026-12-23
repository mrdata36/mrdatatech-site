import React, { useMemo, useState } from 'react';
import type { LicenseRecord, OrderRecord, QuoteRecord } from '../types';
import { computeBusinessKpis, formatTZS } from '../utils/commerce';

interface Props {
  orders: OrderRecord[];
  licenses: LicenseRecord[];
  quotes: QuoteRecord[];
}

export const AdminAnalyticsPanel: React.FC<Props> = ({ orders, licenses, quotes }) => {
  const [range, setRange] = useState<'monthly' | 'weekly'>('monthly');

  const kpis = useMemo(
    () => computeBusinessKpis({ orders, licenses, quotes }),
    [orders, licenses, quotes]
  );

  // Build real aggregated revenue buckets from verified & delivered orders
  const revenueBuckets = useMemo(() => {
    const verified = orders.filter((o) => o.status === 'Verified' || o.status === 'Delivered');
    const now = new Date();
    const buckets: { label: string; value: number }[] = [];

    if (range === 'monthly') {
      for (let i = 5; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const key = `${d.getFullYear()}-${d.getMonth()}`;
        const label = d.toLocaleDateString('en-US', { month: 'short' });
        const sum = verified
          .filter((o) => {
            const od = new Date(o.createdAt);
            return `${od.getFullYear()}-${od.getMonth()}` === key;
          })
          .reduce((acc, o) => acc + o.totalTzs, 0);
        buckets.push({ label, value: sum });
      }
    } else {
      for (let i = 5; i >= 0; i--) {
        const end = new Date(now.getTime() - i * 7 * 24 * 60 * 60 * 1000);
        const start = new Date(end.getTime() - 7 * 24 * 60 * 60 * 1000);
        const label = `W-${i === 0 ? 'Now' : i}`;
        const sum = verified
          .filter((o) => {
            const t = new Date(o.createdAt).getTime();
            return t > start.getTime() && t <= end.getTime();
          })
          .reduce((acc, o) => acc + o.totalTzs, 0);
        buckets.push({ label, value: sum });
      }
    }
    return buckets;
  }, [orders, range]);

  const maxBucket = Math.max(1, ...revenueBuckets.map((b) => b.value));

  // Best-selling software breakdown by order item revenue
  const productBreakdown = useMemo(() => {
    const map = new Map<string, { name: string; revenue: number; units: number }>();
    for (const order of orders) {
      if (order.status === 'Cancelled' || order.status === 'Rejected') continue;
      for (const item of order.items) {
        const line =
          (item.unitPriceTzs + (item.includeAnnualSupport ? item.annualSupportTzs : 0)) *
          item.quantity;
        const curr = map.get(item.productName) ?? { name: item.productName, revenue: 0, units: 0 };
        curr.revenue += line;
        curr.units += item.quantity;
        map.set(item.productName, curr);
      }
    }
    return Array.from(map.values()).sort((a, b) => b.revenue - a.revenue);
  }, [orders]);

  const maxProductRev = Math.max(1, ...productBreakdown.map((p) => p.revenue));

  return (
    <div className="space-y-6">
      {/* KPI Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
          <p className="text-xs font-medium text-[#335C67]">Verified Revenue</p>
          <p className="mt-2 font-mono text-lg font-bold text-[#0A2540] tabular-nums">
            {formatTZS(kpis.verifiedRevenueTzs)}
          </p>
        </div>
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
          <p className="text-xs font-medium text-[#335C67]">Pending Payments</p>
          <p className="mt-2 font-mono text-2xl font-bold text-amber-700 tabular-nums">
            {kpis.pendingPaymentsCount}
          </p>
          <p className="mt-0.5 font-mono text-[11px] text-[#64748B] tabular-nums">
            {formatTZS(kpis.pendingPaymentsTzs)}
          </p>
        </div>
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
          <p className="text-xs font-medium text-[#335C67]">Active Licenses</p>
          <p className="mt-2 font-mono text-2xl font-bold text-[#0A2540] tabular-nums">
            {kpis.activeLicensesCount}
          </p>
        </div>
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
          <p className="text-xs font-medium text-[#335C67]">Expiring Support (30d)</p>
          <p className="mt-2 font-mono text-2xl font-bold text-[#0A2540] tabular-nums">
            {kpis.expiringSupportCount}
          </p>
        </div>
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
          <p className="text-xs font-medium text-[#335C67]">Open Quotes</p>
          <p className="mt-2 font-mono text-2xl font-bold text-[#0A2540] tabular-nums">
            {kpis.openQuotesCount}
          </p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Revenue Bar Chart (Pure responsive SVG) */}
        <div className="lg:col-span-7 rounded-xl border border-[#E2E8F0] bg-white p-5 space-y-4 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-[#0A2540]">Revenue Overview (TZS)</h2>
              <p className="text-[11px] text-[#64748B]">Verified & delivered orders only</p>
            </div>
            <div className="flex items-center rounded-md border border-[#E2E8F0] bg-[#E2E8F0]/60 p-0.5 text-[11px] font-semibold">
              {(['monthly', 'weekly'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRange(r)}
                  className={`rounded px-2.5 py-1 capitalize transition-colors ${
                    range === r ? 'bg-white text-[#0A2540] shadow-xs' : 'text-[#64748B]'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          <div className="w-full overflow-x-auto">
            <svg
              viewBox="0 0 480 180"
              className="w-full h-44"
              role="img"
              aria-label="Verified revenue chart in TZS"
            >
              {/* Baseline gridlines */}
              {[0, 0.5, 1].map((step) => {
                const y = 140 - step * 110;
                return (
                  <line
                    key={step}
                    x1="12"
                    x2="468"
                    y1={y}
                    y2={y}
                    stroke="#E2E8F0"
                    strokeWidth="1"
                    strokeDasharray={step === 0 ? undefined : '4 4'}
                  />
                );
              })}
              {revenueBuckets.map((b, i) => {
                const slot = 456 / revenueBuckets.length;
                const barW = 42;
                const x = 12 + i * slot + (slot - barW) / 2;
                const h = b.value > 0 ? Math.max(8, (b.value / maxBucket) * 108) : 3;
                const y = 140 - h;
                return (
                  <g key={b.label}>
                    <rect
                      x={x}
                      y={y}
                      width={barW}
                      height={h}
                      rx="4"
                      fill={b.value > 0 ? '#0A2540' : '#E2E8F0'}
                    />
                    {b.value > 0 && (
                      <rect x={x} y={y} width={barW} height="4" rx="2" fill="#00D4FF" />
                    )}
                    <text
                      x={x + barW / 2}
                      y="160"
                      textAnchor="middle"
                      fontSize="11"
                      fill="#64748B"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {b.label}
                    </text>
                    {b.value > 0 && (
                      <text
                        x={x + barW / 2}
                        y={y - 6}
                        textAnchor="middle"
                        fontSize="9"
                        fill="#335C67"
                        fontFamily="JetBrains Mono, monospace"
                      >
                        {b.value >= 1_000_000
                          ? `${(b.value / 1_000_000).toFixed(1)}M`
                          : `${Math.round(b.value / 1000)}k`}
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Best-Selling Software Breakdown */}
        <div className="lg:col-span-5 rounded-xl border border-[#E2E8F0] bg-white p-5 space-y-4 shadow-xs">
          <div>
            <h2 className="text-sm font-bold text-[#0A2540]">Best-Selling Software</h2>
            <p className="text-[11px] text-[#64748B]">Active, verified & pending order volume</p>
          </div>
          {productBreakdown.length === 0 ? (
            <p className="text-xs text-[#64748B]">No order line items recorded yet.</p>
          ) : (
            <div className="space-y-4">
              {productBreakdown.map((item) => {
                const pct = Math.max(6, Math.round((item.revenue / maxProductRev) * 100));
                return (
                  <div key={item.name} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-[#0A2540] truncate">{item.name}</span>
                      <span className="font-mono text-[11px] font-semibold text-[#335C67] tabular-nums whitespace-nowrap">
                        {formatTZS(item.revenue)} ({item.units})
                      </span>
                    </div>
                    <div className="h-2.5 w-full rounded-full bg-[#E2E8F0] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#0A2540] to-[#00D4FF]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
