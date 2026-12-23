import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  FileText,
  LayoutDashboard,
  LifeBuoy,
  Lock,
  LogOut,
  Package,
  Pencil,
  Plus,
  RotateCcw,
  Settings,
  ShoppingCart,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DEMO_ADMIN_EMAIL, DEMO_ADMIN_PIN } from '../services/store';
import type {
  ProductStatus,
  QuoteStatus,
  SiteSettings,
  SoftwareProduct,
  TicketStatus,
} from '../types';
import { EASE_ENGINEERING, StatusLabel } from '../components/MotionPrimitives';
import { formatTZS } from '../utils/commerce';

type AdminTab = 'overview' | 'products' | 'orders' | 'quotes' | 'tickets' | 'settings';

const EMPTY_PRODUCT_FORM = {
  id: '',
  slug: '',
  name: '',
  category: 'Business' as SoftwareProduct['category'],
  status: 'Available' as ProductStatus,
  connectivity: 'Web & Local Server' as SoftwareProduct['connectivity'],
  summaryEn: '',
  singlePrice: '750000',
  multiPrice: '1450000',
  lifetimePrice: '2500000',
  previewVariant: 'business' as SoftwareProduct['previewVariant'],
};

const INPUT_CLS =
  'h-9 w-full rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-sm text-[#0A2540] placeholder:text-[#94A3B8] focus:bg-white focus:border-[#00D4FF] focus:outline-none focus:ring-2 focus:ring-[#00D4FF]/20';
const INPUT_LG_CLS =
  'h-10 w-full rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-sm text-[#0A2540] placeholder:text-[#94A3B8] focus:bg-white focus:border-[#00D4FF] focus:outline-none focus:ring-2 focus:ring-[#00D4FF]/20';

export const AdminPage: React.FC = () => {
  const {
    store,
    isAdminAuthed,
    loginAdmin,
    logoutAdmin,
    upsertProduct,
    deleteProduct,
    updateOrderStatus,
    updateQuote,
    updateTicket,
    updateSettings,
    resetStoreData,
  } = useApp();

  const [tab, setTab] = useState<AdminTab>('overview');

  // Login form
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPin, setLoginPin] = useState('');
  const [loginError, setLoginError] = useState('');

  // Product editor state
  const [editingProduct, setEditingProduct] = useState(false);
  const [prodForm, setProdForm] = useState(EMPTY_PRODUCT_FORM);
  const [prodError, setProdError] = useState('');

  // Quote note draft map
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [ticketNoteDrafts, setTicketNoteDrafts] = useState<Record<string, string>>({});

  // Settings draft
  const [settingsDraft, setSettingsDraft] = useState<SiteSettings>(store.settings);

  React.useEffect(() => {
    setSettingsDraft(store.settings);
  }, [store.settings]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const ok = loginAdmin(loginEmail, loginPin);
    if (!ok) {
      setLoginError(`Invalid credentials. Use ${DEMO_ADMIN_EMAIL} and PIN ${DEMO_ADMIN_PIN}.`);
      return;
    }
    setLoginError('');
  };

  if (!isAdminAuthed) {
    return (
      <div className="mx-auto max-w-md px-4 py-20">
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-7 space-y-6 shadow-sm">
          <div className="space-y-2">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E2E8F0] bg-[#0F172A] text-[#00D4FF]">
              <Lock className="w-5 h-5" />
            </div>
            <h1 className="text-xl font-bold text-[#0A2540]">Admin CMS Login</h1>
            <p className="text-xs text-[#64748B]">
              Protected demo console for managing software, orders, quotes, tickets, and live settings.
            </p>
          </div>

          <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-xs space-y-1">
            <p className="text-[#64748B]">Demo Credentials (localStorage session):</p>
            <p className="font-mono text-[#335C67]">
              Email: <span className="font-semibold text-[#0A2540]">{DEMO_ADMIN_EMAIL}</span>
            </p>
            <p className="font-mono text-[#335C67]">
              PIN: <span className="font-semibold text-[#0A2540]">{DEMO_ADMIN_PIN}</span>
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-[#335C67] mb-1.5" htmlFor="adm-email">
                Email
              </label>
              <input
                id="adm-email"
                type="email"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder={DEMO_ADMIN_EMAIL}
                className={INPUT_LG_CLS}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#335C67] mb-1.5" htmlFor="adm-pin">
                Demo PIN
              </label>
              <input
                id="adm-pin"
                type="password"
                value={loginPin}
                onChange={(e) => setLoginPin(e.target.value)}
                placeholder="••••"
                className={`${INPUT_LG_CLS} font-mono`}
              />
            </div>
            {loginError && <p className="text-xs text-rose-600">{loginError}</p>}
            <button
              type="submit"
              className="h-10 w-full rounded-md bg-[#00D4FF] text-sm font-semibold text-[#0A2540] hover:bg-[#00BFE6]"
            >
              Sign In to Admin
            </button>
          </form>
        </div>
      </div>
    );
  }

  const tabs: { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }>; count?: number }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'products', label: 'Products', icon: Package, count: store.products.length },
    { id: 'orders', label: 'Orders', icon: ShoppingCart, count: store.orders.length },
    { id: 'quotes', label: 'Quotes', icon: FileText, count: store.quotes.length },
    { id: 'tickets', label: 'Tickets', icon: LifeBuoy, count: store.tickets.length },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const pendingQuotesCount = store.quotes.filter((q) => q.status === 'New' || q.status === 'Reviewed').length;
  const openTicketsCount = store.tickets.filter((t) => t.status !== 'Resolved').length;

  const openNewProduct = () => {
    setProdForm(EMPTY_PRODUCT_FORM);
    setProdError('');
    setEditingProduct(true);
  };

  const openEditProduct = (p: SoftwareProduct) => {
    setProdForm({
      id: p.id,
      slug: p.slug,
      name: p.name,
      category: p.category,
      status: p.status,
      connectivity: p.connectivity,
      summaryEn: p.summaryEn,
      singlePrice: String(p.tiers[0]?.priceTzs ?? 750000),
      multiPrice: String(p.tiers[1]?.priceTzs ?? 1450000),
      lifetimePrice: String(p.tiers[2]?.priceTzs ?? 2500000),
      previewVariant: p.previewVariant,
    });
    setProdError('');
    setEditingProduct(true);
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prodForm.name.trim() || !prodForm.summaryEn.trim()) {
      setProdError('Product name and summary are required.');
      return;
    }
    const existing = store.products.find((p) => p.id === prodForm.id);
    const slug =
      prodForm.slug.trim() ||
      prodForm.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
    const single = Math.max(0, Number(prodForm.singlePrice) || 0);
    const multi = Math.max(0, Number(prodForm.multiPrice) || 0);
    const lifetime = Math.max(0, Number(prodForm.lifetimePrice) || 0);

    const record: SoftwareProduct = existing
      ? {
          ...existing,
          name: prodForm.name.trim(),
          slug,
          category: prodForm.category,
          status: prodForm.status,
          connectivity: prodForm.connectivity,
          summaryEn: prodForm.summaryEn.trim(),
          previewVariant: prodForm.previewVariant,
          tiers: existing.tiers.map((t, idx) => ({
            ...t,
            priceTzs: idx === 0 ? single : idx === 1 ? multi : lifetime,
          })),
        }
      : {
          id: `prod-${Date.now()}`,
          slug,
          name: prodForm.name.trim(),
          nameSw: prodForm.name.trim(),
          category: prodForm.category,
          status: prodForm.status,
          version: 'Release 1.0',
          connectivity: prodForm.connectivity,
          summaryEn: prodForm.summaryEn.trim(),
          summarySw: prodForm.summaryEn.trim(),
          descriptionEn: prodForm.summaryEn.trim(),
          descriptionSw: prodForm.summaryEn.trim(),
          highlightsEn: ['Custom licensing in TZS', 'Local setup & training', 'Role-based access'],
          highlightsSw: ['Leseni za TZS', 'Ufungaji na mafunzo', 'Ruhusa za watumiaji'],
          featuresEn: ['Core operations dashboard', 'Reporting & export', 'Backup & audit logs'],
          featuresSw: ['Dashibodi kuu', 'Ripoti na uhamishaji', 'Backup na audit logs'],
          requirementsEn: ['Modern browser or local server'],
          requirementsSw: ['Kivinjari cha kisasa au seva ya ndani'],
          tiers: [
            {
              key: 'single',
              labelEn: 'Single Branch',
              labelSw: 'Tawi Moja',
              priceTzs: single,
              annualSupportTzs: Math.round(single * 0.25),
              descriptionEn: 'Single location deployment.',
              descriptionSw: 'Eneo moja la kazi.',
            },
            {
              key: 'multi',
              labelEn: 'Multi-Branch',
              labelSw: 'Matawi Mengi',
              priceTzs: multi,
              annualSupportTzs: Math.round(multi * 0.25),
              descriptionEn: 'Multi-branch reporting & sync.',
              descriptionSw: 'Ripoti za matawi mengi.',
            },
            {
              key: 'lifetime',
              labelEn: 'Enterprise / Lifetime',
              labelSw: 'Biashara / Maisha',
              priceTzs: lifetime,
              annualSupportTzs: Math.round(lifetime * 0.2),
              descriptionEn: 'Full enterprise license.',
              descriptionSw: 'Leseni kamili ya biashara.',
            },
          ],
          faqs: [],
          previewVariant: prodForm.previewVariant,
          featured: false,
        };

    upsertProduct(record);
    setEditingProduct(false);
    setProdError('');
  };

  return (
    <div className="mx-auto max-w-[1380px] px-4 sm:px-6 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-[#E2E8F0] pb-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0A2540]">MRDATA Admin Console</h1>
          <p className="text-xs text-[#64748B] mt-1">
            Client-side CMS backed by localStorage service layer. Changes apply across the site immediately.
          </p>
        </div>
        <button
          type="button"
          onClick={logoutAdmin}
          className="inline-flex h-9 items-center gap-2 rounded-md border border-[#E2E8F0] bg-white px-3.5 text-xs font-semibold text-[#0A2540] hover:border-[#94A3B8] w-fit shadow-xs"
        >
          <LogOut className="w-3.5 h-3.5 text-[#335C67]" />
          Sign Out
        </button>
      </div>

      {/* Tab Bar */}
      <div className="flex flex-wrap items-center gap-1 rounded-lg border border-[#E2E8F0] bg-[#E2E8F0]/60 p-1 w-fit">
        {tabs.map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`relative flex items-center gap-2 px-3 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
                active ? 'text-[#0A2540]' : 'text-[#64748B] hover:text-[#0A2540]'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="admin-active-tab"
                  transition={{ duration: 0.22, ease: EASE_ENGINEERING }}
                  className="absolute inset-0 rounded-md bg-white shadow-xs"
                />
              )}
              <Icon className="relative z-10 w-3.5 h-3.5" />
              <span className="relative z-10">{item.label}</span>
              {typeof item.count === 'number' && (
                <span className="relative z-10 font-mono text-[10px] font-semibold text-[#335C67] tabular-nums">
                  {item.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* OVERVIEW */}
      {tab === 'overview' && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
              <p className="text-xs font-medium text-[#335C67]">Total Orders</p>
              <p className="mt-2 font-mono text-3xl font-bold text-[#0A2540] tabular-nums">
                {store.orders.length}
              </p>
            </div>
            <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
              <p className="text-xs font-medium text-[#335C67]">Pending Quotes</p>
              <p className="mt-2 font-mono text-3xl font-bold text-[#0A2540] tabular-nums">
                {pendingQuotesCount}
              </p>
            </div>
            <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
              <p className="text-xs font-medium text-[#335C67]">Open Tickets</p>
              <p className="mt-2 font-mono text-3xl font-bold text-[#0A2540] tabular-nums">
                {openTicketsCount}
              </p>
            </div>
            <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
              <p className="text-xs font-medium text-[#335C67]">Active Products</p>
              <p className="mt-2 font-mono text-3xl font-bold text-[#0A2540] tabular-nums">
                {store.products.length}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 space-y-4 shadow-xs">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-[#0A2540]">Recent Orders</h2>
                <button
                  type="button"
                  onClick={() => setTab('orders')}
                  className="text-xs font-semibold text-[#0A2540] underline decoration-[#00D4FF] decoration-2 underline-offset-4"
                >
                  View all
                </button>
              </div>
              {store.orders.length === 0 ? (
                <p className="text-xs text-[#64748B]">No customer orders submitted yet.</p>
              ) : (
                <div className="divide-y divide-[#E2E8F0]">
                  {store.orders.slice(0, 4).map((o) => (
                    <div key={o.id} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                      <div>
                        <p className="font-mono font-semibold text-[#335C67]">{o.id}</p>
                        <p className="text-[#0A2540]">{o.businessName}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-mono font-semibold text-[#0A2540] tabular-nums">{formatTZS(o.totalTzs)}</p>
                        <StatusLabel status={o.status} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 space-y-4 shadow-xs">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-[#0A2540]">Recent Quotes & Tickets</h2>
                <button
                  type="button"
                  onClick={() => setTab('quotes')}
                  className="text-xs font-semibold text-[#0A2540] underline decoration-[#00D4FF] decoration-2 underline-offset-4"
                >
                  Review
                </button>
              </div>
              {store.quotes.length === 0 && store.tickets.length === 0 ? (
                <p className="text-xs text-[#64748B]">No inquiries or tickets yet.</p>
              ) : (
                <div className="divide-y divide-[#E2E8F0]">
                  {store.quotes.slice(0, 3).map((q) => (
                    <div key={q.id} className="py-2.5 flex items-center justify-between text-xs">
                      <div>
                        <p className="font-medium text-[#0A2540]">{q.businessName}</p>
                        <p className="text-[#64748B]">{q.service}</p>
                      </div>
                      <StatusLabel status={q.status} />
                    </div>
                  ))}
                  {store.tickets.slice(0, 2).map((tk) => (
                    <div key={tk.id} className="py-2.5 flex items-center justify-between text-xs">
                      <div>
                        <p className="font-medium text-[#0A2540]">{tk.subject}</p>
                        <p className="font-mono text-[10px] text-[#64748B]">{tk.id}</p>
                      </div>
                      <StatusLabel status={tk.status} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* PRODUCTS CRUD */}
      {tab === 'products' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-[#0A2540]">Software Products</h2>
            <button
              type="button"
              onClick={openNewProduct}
              className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[#00D4FF] px-3.5 text-xs font-semibold text-[#0A2540] hover:bg-[#00BFE6]"
            >
              <Plus className="w-4 h-4" />
              Add Software
            </button>
          </div>

          {editingProduct && (
            <form
              onSubmit={handleSaveProduct}
              className="rounded-xl border border-[#00D4FF] bg-white p-6 space-y-4 shadow-sm"
            >
              <h3 className="text-sm font-bold text-[#0A2540]">
                {prodForm.id ? 'Edit Software' : 'New Software Entry'}
              </h3>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-medium text-[#335C67] mb-1">Name *</label>
                  <input
                    value={prodForm.name}
                    onChange={(e) => setProdForm({ ...prodForm, name: e.target.value })}
                    className={INPUT_CLS}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#335C67] mb-1">Category</label>
                  <select
                    value={prodForm.category}
                    onChange={(e) =>
                      setProdForm({ ...prodForm, category: e.target.value as SoftwareProduct['category'] })
                    }
                    className={INPUT_CLS}
                  >
                    <option value="Pharmacy">Pharmacy</option>
                    <option value="Education">Education</option>
                    <option value="Business">Business</option>
                    <option value="POS & Inventory">POS & Inventory</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#335C67] mb-1">Status</label>
                  <select
                    value={prodForm.status}
                    onChange={(e) =>
                      setProdForm({ ...prodForm, status: e.target.value as ProductStatus })
                    }
                    className={INPUT_CLS}
                  >
                    <option value="Available">Available</option>
                    <option value="In Development">In Development</option>
                    <option value="Concept">Concept</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#335C67] mb-1">Summary *</label>
                <textarea
                  rows={2}
                  value={prodForm.summaryEn}
                  onChange={(e) => setProdForm({ ...prodForm, summaryEn: e.target.value })}
                  className="w-full rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-sm text-[#0A2540] focus:bg-white focus:border-[#00D4FF] focus:outline-none focus:ring-2 focus:ring-[#00D4FF]/20"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-medium text-[#335C67] mb-1">Single Tier (TZS)</label>
                  <input
                    type="number"
                    value={prodForm.singlePrice}
                    onChange={(e) => setProdForm({ ...prodForm, singlePrice: e.target.value })}
                    className={`${INPUT_CLS} font-mono`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#335C67] mb-1">Multi-Branch Tier (TZS)</label>
                  <input
                    type="number"
                    value={prodForm.multiPrice}
                    onChange={(e) => setProdForm({ ...prodForm, multiPrice: e.target.value })}
                    className={`${INPUT_CLS} font-mono`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#335C67] mb-1">Lifetime Tier (TZS)</label>
                  <input
                    type="number"
                    value={prodForm.lifetimePrice}
                    onChange={(e) => setProdForm({ ...prodForm, lifetimePrice: e.target.value })}
                    className={`${INPUT_CLS} font-mono`}
                  />
                </div>
              </div>

              {prodError && <p className="text-xs text-rose-600">{prodError}</p>}

              <div className="flex items-center gap-2">
                <button
                  type="submit"
                  className="h-9 rounded-md bg-[#0A2540] px-4 text-xs font-semibold text-[#F8FAFC]"
                >
                  Save Software
                </button>
                <button
                  type="button"
                  onClick={() => setEditingProduct(false)}
                  className="h-9 rounded-md border border-[#E2E8F0] px-4 text-xs font-semibold text-[#64748B] hover:text-[#0A2540]"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          <div className="overflow-x-auto rounded-xl border border-[#E2E8F0] bg-white shadow-xs">
            <table className="w-full min-w-[640px] text-sm">
              <thead>
                <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-left text-xs text-[#335C67]">
                  <th className="px-5 py-3 font-semibold">Product</th>
                  <th className="px-5 py-3 font-semibold">Category</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold text-right">Base Price</th>
                  <th className="px-5 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {store.products.map((p) => (
                  <tr key={p.id} className="hover:bg-[#F8FAFC]">
                    <td className="px-5 py-3.5 font-semibold text-[#0A2540]">{p.name}</td>
                    <td className="px-5 py-3.5 text-xs text-[#64748B]">{p.category}</td>
                    <td className="px-5 py-3.5">
                      <StatusLabel status={p.status} />
                    </td>
                    <td className="px-5 py-3.5 text-right font-mono text-xs font-semibold text-[#0A2540] tabular-nums">
                      {formatTZS(p.tiers[0]?.priceTzs ?? 0)}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEditProduct(p)}
                          aria-label={`Edit ${p.name}`}
                          className="rounded border border-[#E2E8F0] bg-[#F8FAFC] p-1.5 text-[#335C67] hover:text-[#0A2540] hover:border-[#94A3B8]"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteProduct(p.id)}
                          aria-label={`Delete ${p.name}`}
                          className="rounded border border-[#E2E8F0] bg-[#F8FAFC] p-1.5 text-[#64748B] hover:text-rose-600 hover:border-rose-300"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ORDERS */}
      {tab === 'orders' && (
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-[#0A2540]">Orders & Payment References</h2>
          {store.orders.length === 0 ? (
            <div className="rounded-xl border border-[#E2E8F0] bg-white p-10 text-center text-sm text-[#64748B]">
              No orders recorded yet. Add software to the cart and submit checkout to test this view.
            </div>
          ) : (
            <div className="space-y-4">
              {store.orders.map((order) => (
                <div
                  key={order.id}
                  className="rounded-xl border border-[#E2E8F0] bg-white p-5 space-y-4 shadow-xs"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E2E8F0] pb-3">
                    <div>
                      <p className="font-mono text-sm font-bold text-[#335C67]">{order.id}</p>
                      <p className="text-sm font-semibold text-[#0A2540] mt-0.5">
                        {order.customerName} · {order.businessName}
                      </p>
                      <p className="text-xs text-[#64748B] mt-0.5">
                        {order.email} · {order.phone}
                      </p>
                    </div>
                    <div className="text-right space-y-1">
                      <p className="font-mono text-base font-bold text-[#0A2540] tabular-nums">
                        {formatTZS(order.totalTzs)}
                      </p>
                      <StatusLabel status={order.status} />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div>
                      <p className="text-[#64748B]">Payment Channel</p>
                      <p className="font-medium text-[#0A2540] mt-0.5">{order.paymentMethod}</p>
                    </div>
                    <div>
                      <p className="text-[#64748B]">Transaction Reference</p>
                      <p className="font-mono font-semibold text-[#0A2540] mt-0.5">{order.transactionRef}</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] pt-3">
                    <div className="text-xs text-[#64748B]">
                      {order.items
                        .map((i) => `${i.productName} (${i.tierLabel} ×${i.quantity})`)
                        .join(', ')}
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => updateOrderStatus(order.id, 'Verified')}
                        className="h-8 rounded-md border border-emerald-300 bg-emerald-50 px-3 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
                      >
                        Mark Verified
                      </button>
                      <button
                        type="button"
                        onClick={() => updateOrderStatus(order.id, 'Delivered')}
                        className="h-8 rounded-md border border-sky-300 bg-sky-50 px-3 text-xs font-semibold text-sky-800 hover:bg-sky-100"
                      >
                        Mark Delivered
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* QUOTES & INQUIRIES */}
      {tab === 'quotes' && (
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-[#0A2540]">Quotes & Inquiries</h2>
          {store.quotes.length === 0 ? (
            <div className="rounded-xl border border-[#E2E8F0] bg-white p-10 text-center text-sm text-[#64748B]">
              No quotation requests submitted yet.
            </div>
          ) : (
            <div className="space-y-4">
              {store.quotes.map((q) => {
                const draftNote = noteDrafts[q.id] ?? q.internalNotes;
                return (
                  <div
                    key={q.id}
                    className="rounded-xl border border-[#E2E8F0] bg-white p-5 space-y-4 shadow-xs"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E2E8F0] pb-3">
                      <div>
                        <p className="font-mono text-xs font-semibold text-[#335C67]">{q.id}</p>
                        <h3 className="text-sm font-bold text-[#0A2540] mt-0.5">
                          {q.name} · {q.businessName}
                        </h3>
                        <p className="text-xs text-[#64748B] mt-0.5">
                          {q.service} · {q.budgetRange} · Prefer {q.preferredContact}
                        </p>
                      </div>
                      <select
                        aria-label={`Status for quote ${q.id}`}
                        value={q.status}
                        onChange={(e) => updateQuote(q.id, { status: e.target.value as QuoteStatus })}
                        className="h-8 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 text-xs font-medium text-[#0A2540]"
                      >
                        <option value="New">New</option>
                        <option value="Reviewed">Reviewed</option>
                        <option value="Quoted">Quoted</option>
                        <option value="Closed">Closed</option>
                      </select>
                    </div>

                    <p className="text-sm text-[#335C67]">{q.description}</p>
                    <p className="text-xs text-[#64748B]">
                      {q.email} · {q.phone}
                    </p>

                    <div className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-[#E2E8F0]">
                      <input
                        value={draftNote}
                        onChange={(e) =>
                          setNoteDrafts((prev) => ({ ...prev, [q.id]: e.target.value }))
                        }
                        placeholder="Add internal note..."
                        aria-label={`Internal note for quote ${q.id}`}
                        className="h-9 flex-1 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-xs text-[#0A2540] focus:bg-white focus:border-[#00D4FF] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => updateQuote(q.id, { internalNotes: draftNote })}
                        className="h-9 rounded-md bg-[#0A2540] px-4 text-xs font-semibold text-[#F8FAFC]"
                      >
                        Save Note
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* SUPPORT TICKETS */}
      {tab === 'tickets' && (
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-[#0A2540]">Support Tickets</h2>
          {store.tickets.length === 0 ? (
            <div className="rounded-xl border border-[#E2E8F0] bg-white p-10 text-center text-sm text-[#64748B]">
              No support tickets submitted yet.
            </div>
          ) : (
            <div className="space-y-4">
              {store.tickets.map((tk) => {
                const draft = ticketNoteDrafts[tk.id] ?? tk.resolutionNote ?? '';
                return (
                  <div
                    key={tk.id}
                    className="rounded-xl border border-[#E2E8F0] bg-white p-5 space-y-3 shadow-xs"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E2E8F0] pb-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-semibold text-[#335C67]">{tk.id}</span>
                          <span aria-hidden="true" className="text-[#94A3B8]">·</span>
                          <StatusLabel status={tk.priority} />
                        </div>
                        <h3 className="text-sm font-bold text-[#0A2540] mt-1">{tk.subject}</h3>
                        <p className="text-xs text-[#64748B] mt-0.5">
                          {tk.name} · {tk.productOrService} · {tk.phone}
                        </p>
                      </div>
                      <select
                        aria-label={`Status for ticket ${tk.id}`}
                        value={tk.status}
                        onChange={(e) =>
                          updateTicket(tk.id, { status: e.target.value as TicketStatus })
                        }
                        className="h-8 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 text-xs font-medium text-[#0A2540]"
                      >
                        <option value="Open">Open</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Resolved">Resolved</option>
                      </select>
                    </div>

                    <p className="text-sm text-[#335C67]">{tk.message}</p>

                    <div className="flex flex-col sm:flex-row gap-2 border-t border-[#E2E8F0] pt-3">
                      <input
                        value={draft}
                        onChange={(e) =>
                          setTicketNoteDrafts((prev) => ({ ...prev, [tk.id]: e.target.value }))
                        }
                        placeholder="Resolution note..."
                        className="h-9 flex-1 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-xs text-[#0A2540] focus:bg-white focus:border-[#00D4FF] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          updateTicket(tk.id, { status: 'Resolved', resolutionNote: draft })
                        }
                        className="h-9 rounded-md border border-emerald-300 bg-emerald-50 px-4 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
                      >
                        Resolve Ticket
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* SETTINGS */}
      {tab === 'settings' && (
        <div className="max-w-3xl space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-[#0A2540]">Site & Contact Settings</h2>
            <button
              type="button"
              onClick={resetStoreData}
              className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#E2E8F0] bg-white px-3 text-xs font-medium text-[#64748B] hover:text-[#0A2540]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Restore Defaults
            </button>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              updateSettings(settingsDraft);
            }}
            className="rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-4 shadow-xs"
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-[#335C67] mb-1" htmlFor="set-brand">
                  Brand Name
                </label>
                <input
                  id="set-brand"
                  value={settingsDraft.brandName}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, brandName: e.target.value })}
                  className={INPUT_LG_CLS}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#335C67] mb-1" htmlFor="set-tagline">
                  Tagline
                </label>
                <input
                  id="set-tagline"
                  value={settingsDraft.tagline}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, tagline: e.target.value })}
                  className={`${INPUT_LG_CLS} font-mono text-xs`}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-[#335C67] mb-1" htmlFor="set-wa">
                  WhatsApp Number
                </label>
                <input
                  id="set-wa"
                  value={settingsDraft.whatsappNumber}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, whatsappNumber: e.target.value })
                  }
                  className={`${INPUT_LG_CLS} font-mono`}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#335C67] mb-1" htmlFor="set-phone">
                  Phone Number
                </label>
                <input
                  id="set-phone"
                  value={settingsDraft.phone}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, phone: e.target.value })}
                  className={`${INPUT_LG_CLS} font-mono`}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-[#335C67] mb-1" htmlFor="set-email">
                  Contact Email
                </label>
                <input
                  id="set-email"
                  value={settingsDraft.email}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, email: e.target.value })}
                  className={INPUT_LG_CLS}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#335C67] mb-1" htmlFor="set-location">
                  Office Location
                </label>
                <input
                  id="set-location"
                  value={settingsDraft.location}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, location: e.target.value })}
                  className={INPUT_LG_CLS}
                />
              </div>
            </div>

            <div className="border-t border-[#E2E8F0] pt-4 space-y-3">
              <p className="text-xs font-bold text-[#0A2540]">Checkout Payment Instructions</p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-[#335C67] mb-1">M-Pesa</label>
                  <input
                    value={settingsDraft.mpesaPaybill}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, mpesaPaybill: e.target.value })
                    }
                    className={`${INPUT_CLS} font-mono text-xs`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#335C67] mb-1">Mixx by Yas / Tigo Pesa</label>
                  <input
                    value={settingsDraft.tigoPaybill}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, tigoPaybill: e.target.value })
                    }
                    className={`${INPUT_CLS} font-mono text-xs`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#335C67] mb-1">Airtel Money</label>
                  <input
                    value={settingsDraft.airtelPaybill}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, airtelPaybill: e.target.value })
                    }
                    className={`${INPUT_CLS} font-mono text-xs`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#335C67] mb-1">Bank Transfer</label>
                  <input
                    value={settingsDraft.bankDetails}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, bankDetails: e.target.value })
                    }
                    className={`${INPUT_CLS} font-mono text-xs`}
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="h-10 rounded-md bg-[#00D4FF] px-5 text-sm font-semibold text-[#0A2540] hover:bg-[#00BFE6]"
            >
              Save Settings
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
