import React, { useMemo, useState } from 'react';
import { CheckCircle2, ChevronDown, Search } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SUPPORT_FAQS } from '../data/seed';
import type { TicketPriority } from '../types';
import { validateTicketForm } from '../utils/commerce';

export const SupportPage: React.FC = () => {
  const { store, t, language, submitTicket, navigate } = useApp();
  const [faqQuery, setFaqQuery] = useState('');
  const [openFaqId, setOpenFaqId] = useState<string | null>(SUPPORT_FAQS[0].id);

  // Ticket form state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [productOrService, setProductOrService] = useState('Pharmacy Management System');
  const [priority, setPriority] = useState<TicketPriority>('Normal');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [ticketId, setTicketId] = useState<string | null>(null);

  const filteredFaqs = useMemo(() => {
    const q = faqQuery.trim().toLowerCase();
    if (!q) return SUPPORT_FAQS;
    return SUPPORT_FAQS.filter((f) => {
      const hay = `${f.categoryEn} ${f.categorySw} ${f.qEn} ${f.qSw} ${f.aEn} ${f.aSw}`.toLowerCase();
      return hay.includes(q);
    });
  }, [faqQuery]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = validateTicketForm({
      name,
      email,
      phone,
      productOrService,
      subject,
      message,
    });
    if (!res.valid) {
      setErrors(res.errors);
      return;
    }
    setErrors({});
    const created = submitTicket({
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      productOrService,
      priority,
      subject: subject.trim(),
      message: message.trim(),
    });
    setTicketId(created.id);
    setName('');
    setEmail('');
    setPhone('');
    setSubject('');
    setMessage('');
  };

  const inputCls =
    'h-10 w-full rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-sm text-[#0A2540] placeholder:text-[#94A3B8] focus:bg-white focus:border-[#00D4FF] focus:outline-none focus:ring-2 focus:ring-[#00D4FF]/20';

  return (
    <div className="mx-auto max-w-[1280px] px-4 sm:px-6 py-14 space-y-14">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl space-y-3">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#0A2540]">
            {t.support.title}
          </h1>
          <p className="text-sm sm:text-base text-[#64748B]">{t.support.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/track')}
          className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#E2E8F0] bg-white px-3.5 text-xs font-semibold text-[#0A2540] hover:border-[#00D4FF] w-fit shadow-xs"
        >
          <Search className="w-3.5 h-3.5 text-[#335C67]" />
          {t.track.linkLabel}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 items-start">
        {/* Searchable FAQ Accordion */}
        <section className="lg:col-span-6 space-y-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-xl font-bold text-[#0A2540]">{t.support.faqTitle}</h2>
            <div className="relative w-full sm:w-56">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
              <input
                type="search"
                value={faqQuery}
                onChange={(e) => setFaqQuery(e.target.value)}
                placeholder={t.support.faqSearch}
                aria-label={t.support.faqSearch}
                className="h-9 w-full rounded-md border border-[#E2E8F0] bg-white pl-9 pr-3 text-xs text-[#0A2540] placeholder:text-[#94A3B8] focus:border-[#00D4FF] focus:outline-none focus:ring-2 focus:ring-[#00D4FF]/20"
              />
            </div>
          </div>

          <div className="divide-y divide-[#E2E8F0] rounded-xl border border-[#E2E8F0] bg-white shadow-xs">
            {filteredFaqs.length === 0 ? (
              <p className="p-6 text-sm text-[#64748B]">No FAQ matches your search.</p>
            ) : (
              filteredFaqs.map((faq) => {
                const isOpen = openFaqId === faq.id;
                return (
                  <div key={faq.id}>
                    <button
                      type="button"
                      onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                      aria-expanded={isOpen}
                      className="flex w-full items-start justify-between gap-4 px-5 py-4 text-left"
                    >
                      <div>
                        <p className="font-mono text-[10px] font-semibold uppercase tracking-wide text-[#335C67] mb-1">
                          {language === 'sw' ? faq.categorySw : faq.categoryEn}
                        </p>
                        <p className="text-sm font-semibold text-[#0A2540]">
                          {language === 'sw' ? faq.qSw : faq.qEn}
                        </p>
                      </div>
                      <ChevronDown
                        className={`w-4 h-4 text-[#64748B] shrink-0 mt-1 transition-transform ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-5 pb-4 text-sm text-[#64748B] leading-relaxed">
                        {language === 'sw' ? faq.aSw : faq.aEn}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* Submit Support Ticket */}
        <section className="lg:col-span-6 rounded-xl border border-[#E2E8F0] bg-white p-6 sm:p-7 space-y-5 shadow-xs">
          <div>
            <h2 className="text-xl font-bold text-[#0A2540]">{t.support.ticketTitle}</h2>
            <p className="mt-1 text-xs text-[#64748B]">{t.support.ticketDesc}</p>
          </div>

          {ticketId ? (
            <div className="rounded-lg border border-emerald-300 bg-emerald-50 p-5 space-y-3">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-emerald-700" />
                <p className="text-sm font-semibold text-[#0A2540]">
                  Ticket Submitted — <span className="font-mono font-bold text-[#0A2540]">{ticketId}</span>
                </p>
              </div>
              <p className="text-xs text-[#335C67]">
                It is now queued in Admin Support Tickets for resolution tracking.
              </p>
              <button
                type="button"
                onClick={() => setTicketId(null)}
                className="h-9 rounded-md bg-[#0A2540] px-4 text-xs font-semibold text-[#F8FAFC]"
              >
                Open Another Ticket
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div>
                <label className="block text-xs font-medium text-[#335C67] mb-1" htmlFor="tk-name">
                  Full Name *
                </label>
                <input
                  id="tk-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={inputCls}
                />
                {errors.name && <p className="mt-1 text-xs text-rose-600">{errors.name}</p>}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#335C67] mb-1" htmlFor="tk-email">
                    Email *
                  </label>
                  <input
                    id="tk-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={inputCls}
                  />
                  {errors.email && <p className="mt-1 text-xs text-rose-600">{errors.email}</p>}
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#335C67] mb-1" htmlFor="tk-phone">
                    Phone / WhatsApp *
                  </label>
                  <input
                    id="tk-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className={inputCls}
                  />
                  {errors.phone && <p className="mt-1 text-xs text-rose-600">{errors.phone}</p>}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#335C67] mb-1" htmlFor="tk-product">
                    Product / Service *
                  </label>
                  <select
                    id="tk-product"
                    value={productOrService}
                    onChange={(e) => setProductOrService(e.target.value)}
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
                    <option value="General Technical Inquiry">General Technical Inquiry</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#335C67] mb-1" htmlFor="tk-priority">
                    Priority
                  </label>
                  <select
                    id="tk-priority"
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as TicketPriority)}
                    className={inputCls}
                  >
                    <option value="Normal">Normal</option>
                    <option value="Urgent">Urgent</option>
                    <option value="Critical">Critical</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#335C67] mb-1" htmlFor="tk-subject">
                  Subject *
                </label>
                <input
                  id="tk-subject"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="e.g. Barcode scanner not responding"
                  className={inputCls}
                />
                {errors.subject && <p className="mt-1 text-xs text-rose-600">{errors.subject}</p>}
              </div>

              <div>
                <label className="block text-xs font-medium text-[#335C67] mb-1" htmlFor="tk-message">
                  Details *
                </label>
                <textarea
                  id="tk-message"
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Describe what happened, any error message, and steps to reproduce..."
                  className="w-full rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-sm text-[#0A2540] placeholder:text-[#94A3B8] focus:bg-white focus:border-[#00D4FF] focus:outline-none focus:ring-2 focus:ring-[#00D4FF]/20"
                />
                {errors.message && <p className="mt-1 text-xs text-rose-600">{errors.message}</p>}
              </div>

              <button
                type="submit"
                className="h-11 w-full rounded-md bg-[#00D4FF] text-sm font-semibold text-[#0A2540] hover:bg-[#00BFE6]"
              >
                {t.support.submitTicket}
              </button>
            </form>
          )}
        </section>
      </div>
    </div>
  );
};
