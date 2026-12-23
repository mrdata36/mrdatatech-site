import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  CheckCircle2,
  Download,
  Eye,
  EyeOff,
  KeyRound,
  LayoutDashboard,
  LifeBuoy,
  Lock,
  LogOut,
  Printer,
  RefreshCw,
  ShoppingCart,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DEMO_CUSTOMER_EMAIL, DEMO_CUSTOMER_PASS } from '../services/store';
import type { OrderRecord, RoutePath, TicketPriority } from '../types';
import { formatDateShort, formatTZS, isExpiringWithinDays, validateTicketForm } from '../utils/commerce';
import { EASE_ENGINEERING, StatusLabel } from '../components/MotionPrimitives';
import { InvoiceModal } from '../components/InvoiceModal';

type PortalTab = 'dashboard' | 'orders' | 'licenses' | 'downloads' | 'support';

const INPUT_CLS =
  'h-10 w-full rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-sm text-[#0A2540] placeholder:text-[#94A3B8] focus:bg-white focus:border-[#00D4FF] focus:outline-none focus:ring-2 focus:ring-[#00D4FF]/20';

export const CustomerPortalPage: React.FC<{ route: RoutePath }> = ({ route }) => {
  const {
    store,
    t,
    language,
    navigate,
    currentCustomer,
    loginCustomer,
    registerCustomer,
    logoutCustomer,
    submitQuote,
    submitTicket,
    showToast,
  } = useApp();

  // Auth form state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [authError, setAuthError] = useState('');

  const [regName, setRegName] = useState('');
  const [regBiz, setRegBiz] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [showRegPassword, setShowRegPassword] = useState(false);

  // Invoice modal
  const [invoiceOrder, setInvoiceOrder] = useState<OrderRecord | null>(null);

  // Support ticket state inside portal
  const [tkProduct, setTkProduct] = useState(store.products[0]?.name ?? 'General Support');
  const [tkPriority, setTkPriority] = useState<TicketPriority>('Normal');
  const [tkSubject, setTkSubject] = useState('');
  const [tkMessage, setTkMessage] = useState('');
  const [tkErrors, setTkErrors] = useState<Record<string, string>>({});
  const [createdTkId, setCreatedTkId] = useState<string | null>(null);

  // Derived customer data
  const myOrders = useMemo(() => {
    if (!currentCustomer) return [];
    const email = currentCustomer.email.toLowerCase();
    return store.orders.filter(
      (o) => o.customerId === currentCustomer.id || o.email.toLowerCase() === email
    );
  }, [currentCustomer, store.orders]);

  const myLicenses = useMemo(() => {
    if (!currentCustomer) return [];
    const email = currentCustomer.email.toLowerCase();
    return store.licenses.filter(
      (l) => l.customerId === currentCustomer.id || l.customerEmail.toLowerCase() === email
    );
  }, [currentCustomer, store.licenses]);

  const activeProductIds = useMemo(
    () => new Set(myLicenses.filter((l) => l.status === 'Active').map((l) => l.productId)),
    [myLicenses]
  );

  // Protected downloads: strictly products where customer holds an Active license & release is Active
  const unlockedReleases = useMemo(
    () =>
      store.releases.filter(
        (r) => r.status === 'Active' && activeProductIds.has(r.productId)
      ),
    [activeProductIds, store.releases]
  );

  const myTickets = useMemo(() => {
    if (!currentCustomer) return [];
    const email = currentCustomer.email.toLowerCase();
    return store.tickets.filter(
      (tk) => tk.customerId === currentCustomer.id || tk.email.toLowerCase() === email
    );
  }, [currentCustomer, store.tickets]);

  // Auth views
  const isRegisterRoute = route === '/customer/register';
  const isLoginRoute = route === '/customer/login' || (!currentCustomer && !isRegisterRoute);

  if (isRegisterRoute && !currentCustomer) {
    return (
      <div className="mx-auto max-w-md px-4 py-16">
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-7 space-y-6 shadow-sm">
          <div className="space-y-1.5">
            <h1 className="text-xl font-bold text-[#0A2540]">{t.customer.registerTitle}</h1>
            <p className="text-xs text-[#64748B]">{t.customer.registerDesc}</p>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!regName.trim() || !regBiz.trim() || !regEmail.includes('@') || regPassword.length < 4) {
                setAuthError('Complete all fields (password min 4 characters).');
                return;
              }
              const res = registerCustomer({
                fullName: regName,
                businessName: regBiz,
                email: regEmail,
                phone: regPhone || '+255 7XX XXX XXX',
                password: regPassword,
              });
              if (res.error) {
                setAuthError(res.error);
                return;
              }
              setAuthError('');
              navigate('/customer/dashboard');
            }}
            className="space-y-3.5"
          >
            <div>
              <label className="block text-xs font-medium text-[#335C67] mb-1">Full Name *</label>
              <input value={regName} onChange={(e) => setRegName(e.target.value)} className={INPUT_CLS} />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#335C67] mb-1">Business Name *</label>
              <input value={regBiz} onChange={(e) => setRegBiz(e.target.value)} className={INPUT_CLS} />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#335C67] mb-1">Email *</label>
              <input type="email" value={regEmail} onChange={(e) => setRegEmail(e.target.value)} className={INPUT_CLS} />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#335C67] mb-1">Phone / WhatsApp</label>
              <input value={regPhone} onChange={(e) => setRegPhone(e.target.value)} placeholder="+255 7XX XXX XXX" className={INPUT_CLS} />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#335C67] mb-1" htmlFor="reg-pass">
                Password *
              </label>
              <div className="relative">
                <input
                  id="reg-pass"
                  type={showRegPassword ? 'text' : 'password'}
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  className={`${INPUT_CLS} pr-10`}
                />
                <button
                  type="button"
                  onClick={() => setShowRegPassword((prev) => !prev)}
                  aria-label={showRegPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showRegPassword}
                  className="absolute right-0 top-0 flex h-10 w-10 items-center justify-center text-[#64748B] hover:text-[#0A2540] transition-colors"
                >
                  {showRegPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            {authError && <p className="text-xs text-rose-600">{authError}</p>}
            <button
              type="submit"
              className="h-10 w-full rounded-md bg-[#00D4FF] text-sm font-semibold text-[#0A2540] hover:bg-[#00BFE6]"
            >
              {t.customer.registerBtn}
            </button>
          </form>
          <p className="text-center text-xs text-[#64748B]">
            {t.customer.haveAccount}{' '}
            <button
              type="button"
              onClick={() => navigate('/customer/login')}
              className="font-semibold text-[#0A2540] underline decoration-[#00D4FF] underline-offset-4"
            >
              {t.customer.loginLink}
            </button>
          </p>
        </div>
      </div>
    );
  }

  if (isLoginRoute && !currentCustomer) {
    return (
      <div className="mx-auto max-w-md px-4 py-16">
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-7 space-y-6 shadow-sm">
          <div className="space-y-1.5">
            <h1 className="text-xl font-bold text-[#0A2540]">{t.customer.loginTitle}</h1>
            <p className="text-xs text-[#64748B]">{t.customer.loginDesc}</p>
          </div>

          <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-xs space-y-1">
            <p className="text-[#64748B]">{t.customer.demoHint}</p>
            <p className="font-mono text-[#335C67]">
              Email: <span className="font-semibold text-[#0A2540]">{DEMO_CUSTOMER_EMAIL}</span>
            </p>
            <p className="font-mono text-[#335C67]">
              Password: <span className="font-semibold text-[#0A2540]">{DEMO_CUSTOMER_PASS}</span>
            </p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              const ok = loginCustomer(loginEmail, loginPassword);
              if (!ok) {
                setAuthError(`Invalid credentials. Try ${DEMO_CUSTOMER_EMAIL} / ${DEMO_CUSTOMER_PASS}.`);
                return;
              }
              setAuthError('');
              navigate('/customer/dashboard');
            }}
            className="space-y-4"
          >
            <div>
              <label className="block text-xs font-medium text-[#335C67] mb-1" htmlFor="cust-email">
                Email
              </label>
              <input
                id="cust-email"
                type="email"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder={DEMO_CUSTOMER_EMAIL}
                className={INPUT_CLS}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#335C67] mb-1" htmlFor="cust-pass">
                Password
              </label>
              <div className="relative">
                <input
                  id="cust-pass"
                  type={showLoginPassword ? 'text' : 'password'}
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="••••••••"
                  className={`${INPUT_CLS} pr-10`}
                />
                <button
                  type="button"
                  onClick={() => setShowLoginPassword((prev) => !prev)}
                  aria-label={showLoginPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showLoginPassword}
                  className="absolute right-0 top-0 flex h-10 w-10 items-center justify-center text-[#64748B] hover:text-[#0A2540] transition-colors"
                >
                  {showLoginPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            {authError && <p className="text-xs text-rose-600">{authError}</p>}
            <button
              type="submit"
              className="h-10 w-full rounded-md bg-[#00D4FF] text-sm font-semibold text-[#0A2540] hover:bg-[#00BFE6]"
            >
              {t.customer.signInBtn}
            </button>
          </form>

          <p className="text-center text-xs text-[#64748B]">
            {t.customer.noAccount}{' '}
            <button
              type="button"
              onClick={() => navigate('/customer/register')}
              className="font-semibold text-[#0A2540] underline decoration-[#00D4FF] underline-offset-4"
            >
              {t.customer.registerLink}
            </button>
          </p>
        </div>
      </div>
    );
  }

  // Authenticated portal view
  const customer = currentCustomer!;
  const activeTab: PortalTab =
    route === '/customer/orders'
      ? 'orders'
      : route === '/customer/licenses'
        ? 'licenses'
        : route === '/customer/downloads'
          ? 'downloads'
          : route === '/customer/support'
            ? 'support'
            : 'dashboard';

  const activeLicensesCount = myLicenses.filter((l) => l.status === 'Active').length;
  const openTicketsCount = myTickets.filter((tk) => tk.status !== 'Resolved').length;
  const hasDueRenewal = myLicenses.some(
    (l) => l.status === 'Active' && isExpiringWithinDays(l.supportExpiryDate, 30)
  );

  const navTabs: { id: PortalTab; path: RoutePath; label: string; icon: React.ComponentType<{ className?: string }>; count?: number }[] = [
    { id: 'dashboard', path: '/customer/dashboard', label: t.customer.tabs.dashboard, icon: LayoutDashboard },
    { id: 'orders', path: '/customer/orders', label: t.customer.tabs.orders, icon: ShoppingCart, count: myOrders.length },
    { id: 'licenses', path: '/customer/licenses', label: t.customer.tabs.licenses, icon: KeyRound, count: myLicenses.length },
    { id: 'downloads', path: '/customer/downloads', label: t.customer.tabs.downloads, icon: Download, count: unlockedReleases.length },
    { id: 'support', path: '/customer/support', label: t.customer.tabs.support, icon: LifeBuoy, count: myTickets.length },
  ];

  const handleRequestRenewal = (productName: string, licenseKey: string) => {
    const q = submitQuote({
      name: customer.fullName,
      businessName: customer.businessName,
      email: customer.email,
      phone: customer.phone,
      service: `License Renewal — ${productName}`,
      budgetRange: 'Annual Support Renewal',
      description: `Renewal request for license key ${licenseKey} (${productName}).`,
      preferredContact: 'WhatsApp',
    });
    showToast(`${t.customer.renewalRequested} (${q.id}).`);
  };

  const handleCreateTicket = (e: React.FormEvent) => {
    e.preventDefault();
    const res = validateTicketForm({
      name: customer.fullName,
      email: customer.email,
      phone: customer.phone,
      productOrService: tkProduct,
      subject: tkSubject,
      message: tkMessage,
    });
    if (!res.valid) {
      setTkErrors(res.errors);
      return;
    }
    setTkErrors({});
    const tk = submitTicket({
      customerId: customer.id,
      name: customer.fullName,
      email: customer.email,
      phone: customer.phone,
      productOrService: tkProduct,
      priority: tkPriority,
      subject: tkSubject.trim(),
      message: tkMessage.trim(),
    });
    setCreatedTkId(tk.id);
    setTkSubject('');
    setTkMessage('');
  };

  return (
    <div className="mx-auto max-w-[1380px] px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-[#E2E8F0] pb-5">
        <div>
          <p className="font-mono text-[11px] font-semibold uppercase tracking-widest text-[#335C67]">
            {customer.businessName}
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-[#0A2540]">{t.customer.title}</h1>
          <p className="text-xs text-[#64748B] mt-0.5">{customer.email}</p>
        </div>
        <button
          type="button"
          onClick={() => {
            logoutCustomer();
            navigate('/customer/login');
          }}
          className="inline-flex h-9 items-center gap-2 rounded-md border border-[#E2E8F0] bg-white px-3.5 text-xs font-semibold text-[#0A2540] hover:border-[#94A3B8] w-fit shadow-xs"
        >
          <LogOut className="w-3.5 h-3.5 text-[#335C67]" />
          {t.customer.signOut}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Sidebar / Tabs */}
        <aside className="lg:col-span-3">
          <nav
            aria-label="Customer portal navigation"
            className="flex flex-wrap lg:flex-col gap-1 rounded-xl border border-[#E2E8F0] bg-white p-2 shadow-xs"
          >
            {navTabs.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.path)}
                  className={`relative flex items-center justify-between gap-2 rounded-md px-3 py-2.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                    active ? 'text-[#0A2540]' : 'text-[#64748B] hover:text-[#0A2540]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="customer-active-tab"
                      transition={{ duration: 0.22, ease: EASE_ENGINEERING }}
                      className="absolute inset-0 rounded-md bg-[#00D4FF]/15 border border-[#00D4FF]/50"
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-2">
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </span>
                  {typeof item.count === 'number' && (
                    <span className="relative z-10 font-mono text-[10px] text-[#335C67] tabular-nums">
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Main Content */}
        <section className="lg:col-span-9 space-y-6">
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
                  <p className="text-xs font-medium text-[#335C67]">{t.customer.kpi.activeLicenses}</p>
                  <p className="mt-2 font-mono text-3xl font-bold text-[#0A2540] tabular-nums">
                    {activeLicensesCount}
                  </p>
                </div>
                <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
                  <p className="text-xs font-medium text-[#335C67]">{t.customer.kpi.totalOrders}</p>
                  <p className="mt-2 font-mono text-3xl font-bold text-[#0A2540] tabular-nums">
                    {myOrders.length}
                  </p>
                </div>
                <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
                  <p className="text-xs font-medium text-[#335C67]">{t.customer.kpi.openTickets}</p>
                  <p className="mt-2 font-mono text-3xl font-bold text-[#0A2540] tabular-nums">
                    {openTicketsCount}
                  </p>
                </div>
                <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
                  <p className="text-xs font-medium text-[#335C67]">{t.customer.kpi.supportStatus}</p>
                  <p className="mt-2 text-lg font-bold text-[#0A2540]">
                    {activeLicensesCount === 0
                      ? t.customer.kpi.none
                      : hasDueRenewal
                        ? t.customer.kpi.renewalDue
                        : t.customer.kpi.covered}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 space-y-3 shadow-xs">
                  <h2 className="text-sm font-bold text-[#0A2540]">{t.customer.tabs.licenses}</h2>
                  {myLicenses.length === 0 ? (
                    <p className="text-xs text-[#64748B]">{t.customer.emptyLicenses}</p>
                  ) : (
                    myLicenses.slice(0, 3).map((lic) => (
                      <div key={lic.id} className="border-t border-[#E2E8F0] pt-3 flex items-center justify-between gap-2 text-xs">
                        <div>
                          <p className="font-semibold text-[#0A2540]">{lic.productName}</p>
                          <p className="font-mono text-[11px] text-[#335C67]">{lic.licenseKey}</p>
                        </div>
                        <StatusLabel status={lic.status} />
                      </div>
                    ))
                  )}
                </div>

                <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 space-y-3 shadow-xs">
                  <h2 className="text-sm font-bold text-[#0A2540]">{t.customer.tabs.orders}</h2>
                  {myOrders.length === 0 ? (
                    <p className="text-xs text-[#64748B]">{t.customer.emptyOrders}</p>
                  ) : (
                    myOrders.slice(0, 3).map((o) => (
                      <div key={o.id} className="border-t border-[#E2E8F0] pt-3 flex items-center justify-between gap-2 text-xs">
                        <div>
                          <p className="font-mono font-semibold text-[#335C67]">{o.id}</p>
                          <p className="font-mono text-[#0A2540] tabular-nums">{formatTZS(o.totalTzs)}</p>
                        </div>
                        <StatusLabel status={o.status} />
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'orders' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-[#0A2540]">{t.customer.tabs.orders}</h2>
              {myOrders.length === 0 ? (
                <div className="rounded-xl border border-[#E2E8F0] bg-white p-10 text-center text-sm text-[#64748B]">
                  {t.customer.emptyOrders}
                </div>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-[#E2E8F0] bg-white shadow-xs">
                  <table className="w-full min-w-[680px] text-xs">
                    <thead>
                      <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-left text-[#335C67]">
                        <th className="px-4 py-3 font-semibold">Order ID</th>
                        <th className="px-4 py-3 font-semibold">Date</th>
                        <th className="px-4 py-3 font-semibold">Items</th>
                        <th className="px-4 py-3 font-semibold">Status</th>
                        <th className="px-4 py-3 font-semibold text-right">Total</th>
                        <th className="px-4 py-3 font-semibold text-right">Invoice</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2E8F0]">
                      {myOrders.map((o) => (
                        <tr key={o.id} className="hover:bg-[#F8FAFC]">
                          <td className="px-4 py-3 font-mono font-semibold text-[#335C67]">{o.id}</td>
                          <td className="px-4 py-3 text-[#64748B]">{formatDateShort(o.createdAt, language)}</td>
                          <td className="px-4 py-3 text-[#0A2540]">
                            {o.items.map((i) => i.productName).join(', ')}
                          </td>
                          <td className="px-4 py-3">
                            <StatusLabel status={o.status} />
                          </td>
                          <td className="px-4 py-3 text-right font-mono font-semibold tabular-nums text-[#0A2540]">
                            {formatTZS(o.totalTzs)}
                          </td>
                          <td className="px-4 py-3 text-right">
                            <button
                              type="button"
                              onClick={() => setInvoiceOrder(o)}
                              className="inline-flex h-7 items-center gap-1 rounded border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 text-[11px] font-semibold text-[#0A2540] hover:border-[#00D4FF]"
                            >
                              <Printer className="w-3 h-3" />
                              PDF
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {activeTab === 'licenses' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-[#0A2540]">{t.customer.tabs.licenses}</h2>
              {myLicenses.length === 0 ? (
                <div className="rounded-xl border border-[#E2E8F0] bg-white p-10 text-center text-sm text-[#64748B]">
                  {t.customer.emptyLicenses}
                </div>
              ) : (
                <div className="space-y-4">
                  {myLicenses.map((lic) => {
                    const expiringSoon =
                      lic.status === 'Active' && isExpiringWithinDays(lic.supportExpiryDate, 30);
                    return (
                      <div
                        key={lic.id}
                        className="rounded-xl border border-[#E2E8F0] bg-white p-5 space-y-4 shadow-xs"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E2E8F0] pb-3">
                          <div>
                            <h3 className="text-base font-bold text-[#0A2540]">{lic.productName}</h3>
                            <p className="text-xs text-[#64748B]">{lic.licenseType}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            {expiringSoon && (
                              <span className="font-mono text-[10px] font-semibold text-amber-700 border border-amber-300 bg-amber-50 rounded px-2 py-0.5">
                                {t.customer.kpi.renewalDue}
                              </span>
                            )}
                            <StatusLabel status={lic.status} />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                          <div>
                            <p className="text-[#64748B]">License Key</p>
                            <p className="font-mono font-bold text-[#0A2540] mt-0.5 select-all">
                              {lic.licenseKey}
                            </p>
                          </div>
                          <div>
                            <p className="text-[#64748B]">{t.customer.devicesLabel}</p>
                            <p className="font-mono font-semibold text-[#0A2540] mt-0.5 tabular-nums">
                              {lic.usedDevices}/{lic.maxDevices} devices
                            </p>
                          </div>
                          <div>
                            <p className="text-[#64748B]">{t.customer.supportExpiry}</p>
                            <p className="font-mono font-semibold text-[#0A2540] mt-0.5">
                              {formatDateShort(lic.supportExpiryDate, language)}
                            </p>
                          </div>
                        </div>

                        <div className="flex justify-end border-t border-[#E2E8F0] pt-3">
                          <button
                            type="button"
                            onClick={() => handleRequestRenewal(lic.productName, lic.licenseKey)}
                            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#00D4FF] bg-[#00D4FF]/10 px-3 text-xs font-semibold text-[#0A2540] hover:bg-[#00D4FF]/20"
                          >
                            <RefreshCw className="w-3.5 h-3.5" />
                            {t.customer.requestRenewal}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {activeTab === 'downloads' && (
            <div className="space-y-4">
              <div>
                <h2 className="text-lg font-bold text-[#0A2540]">{t.customer.downloadsHeading}</h2>
                <p className="text-xs text-[#64748B] mt-0.5">{t.customer.downloadsSub}</p>
              </div>
              <div className="rounded-lg border border-[#E2E8F0] bg-[#0F172A] px-4 py-3 text-xs text-[#94A3B8] flex items-center gap-2">
                <Lock className="w-4 h-4 text-[#00D4FF] shrink-0" />
                <span>{t.customer.downloadNotice}</span>
              </div>
              {unlockedReleases.length === 0 ? (
                <div className="rounded-xl border border-[#E2E8F0] bg-white p-10 text-center text-sm text-[#64748B]">
                  {t.customer.downloadsLocked}
                </div>
              ) : (
                <div className="space-y-3">
                  {unlockedReleases.map((rel) => (
                    <div
                      key={rel.id}
                      className="rounded-xl border border-[#E2E8F0] bg-white p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 shadow-xs"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="font-bold text-[#0A2540]">{rel.productName}</span>
                          <span className="font-mono text-[#335C67]">v{rel.version}</span>
                          <span className="rounded border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#335C67]">
                            {rel.fileType}
                          </span>
                        </div>
                        <p className="text-xs text-[#64748B]">
                          {language === 'sw' ? rel.releaseNotesSw : rel.releaseNotesEn}
                        </p>
                        <p className="font-mono text-[11px] text-[#94A3B8]">
                          {rel.fileLabel} · {rel.fileSizeLabel} · {rel.releaseDate}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          showToast(`Download queued (placeholder): ${rel.fileLabel}`)
                        }
                        className="inline-flex h-9 items-center justify-center gap-1.5 rounded-md bg-[#00D4FF] px-4 text-xs font-semibold text-[#0A2540] hover:bg-[#00BFE6] whitespace-nowrap"
                      >
                        <Download className="w-3.5 h-3.5" />
                        {t.customer.downloadAction}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'support' && (
            <div className="space-y-6">
              <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-4 shadow-xs">
                <h2 className="text-base font-bold text-[#0A2540]">{t.support.ticketTitle}</h2>
                {createdTkId ? (
                  <div className="rounded-lg border border-emerald-300 bg-emerald-50 p-4 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-xs text-[#0A2540]">
                      <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                      <span>
                        Ticket created: <strong className="font-mono">{createdTkId}</strong>
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setCreatedTkId(null)}
                      className="text-xs font-semibold text-[#0A2540] underline"
                    >
                      New Ticket
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleCreateTicket} className="space-y-3" noValidate>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <select
                        value={tkProduct}
                        onChange={(e) => setTkProduct(e.target.value)}
                        className={INPUT_CLS}
                      >
                        {store.products.map((p) => (
                          <option key={p.id} value={p.name}>
                            {p.name}
                          </option>
                        ))}
                        <option value="General Support">General Support</option>
                      </select>
                      <select
                        value={tkPriority}
                        onChange={(e) => setTkPriority(e.target.value as TicketPriority)}
                        className={INPUT_CLS}
                      >
                        <option value="Normal">Normal</option>
                        <option value="Urgent">Urgent</option>
                        <option value="Critical">Critical</option>
                      </select>
                    </div>
                    <input
                      value={tkSubject}
                      onChange={(e) => setTkSubject(e.target.value)}
                      placeholder="Subject *"
                      className={INPUT_CLS}
                    />
                    {tkErrors.subject && <p className="text-xs text-rose-600">{tkErrors.subject}</p>}
                    <textarea
                      rows={3}
                      value={tkMessage}
                      onChange={(e) => setTkMessage(e.target.value)}
                      placeholder="Describe the issue clearly (min 15 characters)..."
                      className="w-full rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-sm text-[#0A2540] focus:bg-white focus:border-[#00D4FF] focus:outline-none"
                    />
                    {tkErrors.message && <p className="text-xs text-rose-600">{tkErrors.message}</p>}
                    <button
                      type="submit"
                      className="h-9 rounded-md bg-[#00D4FF] px-4 text-xs font-semibold text-[#0A2540] hover:bg-[#00BFE6]"
                    >
                      {t.support.submitTicket}
                    </button>
                  </form>
                )}
              </div>

              <div className="space-y-3">
                <h3 className="text-sm font-bold text-[#0A2540]">{t.customer.tabs.support}</h3>
                {myTickets.length === 0 ? (
                  <div className="rounded-xl border border-[#E2E8F0] bg-white p-8 text-center text-xs text-[#64748B]">
                    {t.customer.emptyTickets}
                  </div>
                ) : (
                  myTickets.map((tk) => (
                    <div key={tk.id} className="rounded-xl border border-[#E2E8F0] bg-white p-5 space-y-2 shadow-xs">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-semibold text-[#335C67]">{tk.id}</span>
                          <span className="text-sm font-bold text-[#0A2540]">{tk.subject}</span>
                        </div>
                        <StatusLabel status={tk.status} />
                      </div>
                      <p className="text-xs text-[#64748B]">{tk.message}</p>
                      {tk.resolutionNote && (
                        <p className="rounded border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-900">
                          {tk.resolutionNote}
                        </p>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </section>
      </div>

      <InvoiceModal order={invoiceOrder} onClose={() => setInvoiceOrder(null)} />
    </div>
  );
};
