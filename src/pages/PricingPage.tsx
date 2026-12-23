import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { RETAINER_PLANS } from '../data/seed';
import { EASE_ENGINEERING } from '../components/MotionPrimitives';
import { formatTZS, validateQuoteForm } from '../utils/commerce';

export const PricingPage: React.FC = () => {
  const { store, t, language, navigate, submitQuote, openBookingModal } = useApp();
  const [billingMode, setBillingMode] = useState<'onetime' | 'annual'>('onetime');

  // Quotation form state
  const [name, setName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [service, setService] = useState('Pharmacy Management System');
  const [budgetRange, setBudgetRange] = useState('TZS 750,000 – 1,500,000');
  const [preferredContact, setPreferredContact] = useState<'WhatsApp' | 'Phone Call' | 'Email'>('WhatsApp');
  const [description, setDescription] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submittedQuoteId, setSubmittedQuoteId] = useState<string | null>(null);

  const handleSubmitQuote = (e: React.FormEvent) => {
    e.preventDefault();
    const res = validateQuoteForm({
      name,
      businessName,
      email,
      phone,
      service,
      budgetRange,
      description,
    });
    if (!res.valid) {
      setErrors(res.errors);
      return;
    }
    setErrors({});
    const quote = submitQuote({
      name: name.trim(),
      businessName: businessName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      service,
      budgetRange,
      description: description.trim(),
      preferredContact,
    });
    setSubmittedQuoteId(quote.id);
    setName('');
    setBusinessName('');
    setEmail('');
    setPhone('');
    setDescription('');
  };

  const inputCls =
    'h-10 w-full rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-sm text-[#0A2540] placeholder:text-[#94A3B8] focus:bg-white focus:border-[#00D4FF] focus:outline-none focus:ring-2 focus:ring-[#00D4FF]/20';

  return (
    <div className="mx-auto max-w-[1280px] px-4 sm:px-6 py-14 space-y-20">
      {/* Header + Billing Mode Toggle */}
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl space-y-3">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#0A2540]">
            {t.pricing.title}
          </h1>
          <p className="text-sm sm:text-base text-[#64748B]">{t.pricing.subtitle}</p>
        </div>

        <div
          role="group"
          aria-label="Pricing view"
          className="inline-flex rounded-lg border border-[#E2E8F0] bg-[#E2E8F0]/60 p-1 w-fit shrink-0"
        >
          {(['onetime', 'annual'] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setBillingMode(mode)}
              className={`relative px-4 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
                billingMode === mode ? 'text-[#F8FAFC]' : 'text-[#64748B] hover:text-[#0A2540]'
              }`}
              aria-pressed={billingMode === mode}
            >
              {billingMode === mode && (
                <motion.span
                  layoutId="pricing-mode-pill"
                  transition={{ duration: 0.24, ease: EASE_ENGINEERING }}
                  className="absolute inset-0 rounded-md bg-[#0A2540]"
                />
              )}
              <span className="relative z-10">
                {mode === 'onetime' ? t.pricing.oneTimeTab : t.pricing.annualTab}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Software Pricing Table */}
      <section className="space-y-5">
        <h2 className="text-xl font-bold text-[#0A2540]">{t.pricing.softwareTiersTitle}</h2>
        <div className="overflow-x-auto rounded-xl border border-[#E2E8F0] bg-white shadow-xs">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-left text-xs text-[#335C67]">
                <th className="px-5 py-3.5 font-semibold">System</th>
                <th className="px-5 py-3.5 font-semibold text-right">Single</th>
                <th className="px-5 py-3.5 font-semibold text-right">Multi-Branch</th>
                <th className="px-5 py-3.5 font-semibold text-right">Lifetime / Enterprise</th>
                <th className="px-5 py-3.5 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {store.products.map((prod) => (
                <tr key={prod.id} className="hover:bg-[#F8FAFC] transition-colors">
                  <td className="px-5 py-4">
                    <p className="font-semibold text-[#0A2540]">
                      {language === 'sw' ? prod.nameSw : prod.name}
                    </p>
                    <p className="font-mono text-[11px] text-[#64748B] mt-0.5">
                      {billingMode === 'onetime' ? t.pricing.oneTimeTab : t.pricing.annualTab}
                    </p>
                  </td>
                  {prod.tiers.map((tier) => (
                    <td
                      key={tier.key}
                      className="px-5 py-4 text-right font-mono text-sm font-medium text-[#0A2540] tabular-nums"
                    >
                      {formatTZS(billingMode === 'onetime' ? tier.priceTzs : tier.annualSupportTzs)}
                      {billingMode === 'annual' && (
                        <span className="block text-[10px] text-[#64748B]">{t.pricing.perYear}</span>
                      )}
                    </td>
                  ))}
                  <td className="px-5 py-4 text-right">
                    <button
                      type="button"
                      onClick={() => navigate(`/software/${prod.slug}`)}
                      className="text-xs font-semibold text-[#0A2540] hover:text-[#335C67] underline decoration-[#00D4FF] decoration-2 underline-offset-4 whitespace-nowrap"
                    >
                      Configure
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* IT Maintenance Retainers */}
      <section className="space-y-6">
        <h2 className="text-xl font-bold text-[#0A2540]">{t.pricing.retainersTitle}</h2>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {RETAINER_PLANS.map((plan) => (
            <div
              key={plan.id}
              className={`rounded-xl border p-6 flex flex-col justify-between gap-6 bg-white shadow-xs ${
                plan.highlighted
                  ? 'border-[#00D4FF] ring-2 ring-[#00D4FF]/25'
                  : 'border-[#E2E8F0]'
              }`}
            >
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-bold text-[#0A2540]">
                    {language === 'sw' ? plan.nameSw : plan.nameEn}
                  </h3>
                  <p className="text-xs text-[#64748B] mt-1">
                    {language === 'sw' ? plan.audienceSw : plan.audienceEn}
                  </p>
                </div>

                <div className="border-y border-[#E2E8F0] py-4">
                  <p className="font-mono text-2xl font-bold text-[#0A2540] tabular-nums">
                    {formatTZS(billingMode === 'onetime' ? plan.monthlyPriceTzs : plan.annualPriceTzs)}
                  </p>
                  <p className="text-xs text-[#64748B] mt-0.5">
                    {billingMode === 'onetime' ? t.pricing.perMonth : t.pricing.perYear}
                  </p>
                </div>

                <ul className="space-y-2.5 text-sm text-[#335C67]">
                  {(language === 'sw' ? plan.featuresSw : plan.featuresEn).map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5">
                      <span className="font-mono font-bold text-[#00BFE6]">—</span>
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => openBookingModal(`Retainer: ${plan.nameEn}`)}
                className={`h-10 w-full rounded-md text-sm font-semibold transition-colors ${
                  plan.highlighted
                    ? 'bg-[#00D4FF] text-[#0A2540] hover:bg-[#00BFE6]'
                    : 'border border-[#E2E8F0] bg-[#F8FAFC] text-[#0A2540] hover:border-[#94A3B8]'
                }`}
              >
                {t.services.bookService}
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Validated Quotation Request Form */}
      <section
        id="quotation-form"
        className="rounded-xl border border-[#E2E8F0] bg-white p-6 sm:p-8 lg:p-10 shadow-xs"
      >
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-4">
            <h2 className="text-2xl font-bold tracking-tight text-[#0A2540]">
              {t.pricing.quoteTitle}
            </h2>
            <p className="text-sm text-[#64748B] leading-relaxed">{t.pricing.quoteDesc}</p>
            <div className="border-t border-[#E2E8F0] pt-4 space-y-2 text-xs text-[#64748B]">
              <p className="font-semibold text-[#335C67]">What happens after submitting:</p>
              <p>1. You receive a unique QTE tracking reference immediately.</p>
              <p>2. Your request appears live inside the Admin Quotes dashboard.</p>
              <p>3. Our team responds via your preferred contact channel.</p>
            </div>
          </div>

          <div className="lg:col-span-7">
            {submittedQuoteId ? (
              <div className="rounded-xl border border-emerald-300 bg-emerald-50 p-6 space-y-4">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="w-6 h-6 text-emerald-700 shrink-0" />
                  <div>
                    <h3 className="text-base font-bold text-[#0A2540]">
                      Quotation Request Saved
                    </h3>
                    <p className="text-xs text-[#335C67]">
                      Tracking ID:{' '}
                      <span className="font-mono font-semibold text-[#0A2540]">{submittedQuoteId}</span>
                    </p>
                  </div>
                </div>
                <p className="text-xs text-[#64748B]">
                  You can inspect and update the status of this submission inside the Admin Dashboard.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmittedQuoteId(null)}
                  className="h-9 rounded-md bg-[#0A2540] px-4 text-xs font-semibold text-[#F8FAFC]"
                >
                  Submit Another Request
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmitQuote} className="space-y-4" noValidate>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#335C67] mb-1.5" htmlFor="qt-name">
                      Full Name *
                    </label>
                    <input
                      id="qt-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className={inputCls}
                    />
                    {errors.name && <p className="mt-1 text-xs text-rose-600">{errors.name}</p>}
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#335C67] mb-1.5" htmlFor="qt-biz">
                      Business / Organization *
                    </label>
                    <input
                      id="qt-biz"
                      type="text"
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                      className={inputCls}
                    />
                    {errors.businessName && (
                      <p className="mt-1 text-xs text-rose-600">{errors.businessName}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#335C67] mb-1.5" htmlFor="qt-email">
                      Email *
                    </label>
                    <input
                      id="qt-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className={inputCls}
                    />
                    {errors.email && <p className="mt-1 text-xs text-rose-600">{errors.email}</p>}
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#335C67] mb-1.5" htmlFor="qt-phone">
                      Phone / WhatsApp *
                    </label>
                    <input
                      id="qt-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className={inputCls}
                    />
                    {errors.phone && <p className="mt-1 text-xs text-rose-600">{errors.phone}</p>}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#335C67] mb-1.5" htmlFor="qt-service">
                      Service / System *
                    </label>
                    <select
                      id="qt-service"
                      value={service}
                      onChange={(e) => setService(e.target.value)}
                      className={inputCls}
                    >
                      {store.products.map((p) => (
                        <option key={p.id} value={p.name}>
                          {p.name}
                        </option>
                      ))}
                      {store.services.map((s) => (
                        <option key={s.id} value={s.titleEn}>
                          {s.titleEn}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#335C67] mb-1.5" htmlFor="qt-budget">
                      Budget Range (TZS) *
                    </label>
                    <select
                      id="qt-budget"
                      value={budgetRange}
                      onChange={(e) => setBudgetRange(e.target.value)}
                      className={inputCls}
                    >
                      <option>Under TZS 750,000</option>
                      <option>TZS 750,000 – 1,500,000</option>
                      <option>TZS 1,500,000 – 3,500,000</option>
                      <option>TZS 3,500,000 – 8,000,000</option>
                      <option>TZS 8,000,000+</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#335C67] mb-1.5" htmlFor="qt-contact">
                      Preferred Contact
                    </label>
                    <select
                      id="qt-contact"
                      value={preferredContact}
                      onChange={(e) =>
                        setPreferredContact(e.target.value as 'WhatsApp' | 'Phone Call' | 'Email')
                      }
                      className={inputCls}
                    >
                      <option value="WhatsApp">WhatsApp</option>
                      <option value="Phone Call">Phone Call</option>
                      <option value="Email">Email</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#335C67] mb-1.5" htmlFor="qt-desc">
                    Project Description *
                  </label>
                  <textarea
                    id="qt-desc"
                    rows={4}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe your number of branches/users, hardware setup, or desired features..."
                    className="w-full rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-sm text-[#0A2540] placeholder:text-[#94A3B8] focus:bg-white focus:border-[#00D4FF] focus:outline-none focus:ring-2 focus:ring-[#00D4FF]/20"
                  />
                  {errors.description && (
                    <p className="mt-1 text-xs text-rose-600">{errors.description}</p>
                  )}
                </div>

                <button
                  type="submit"
                  className="h-11 rounded-md bg-[#00D4FF] px-6 text-sm font-semibold text-[#0A2540] hover:bg-[#00BFE6] transition-colors"
                >
                  {t.pricing.submitQuote}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
