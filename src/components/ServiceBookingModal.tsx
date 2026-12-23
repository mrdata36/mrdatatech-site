import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { validateQuoteForm } from '../utils/commerce';
import { EASE_ENGINEERING } from './MotionPrimitives';

export const ServiceBookingModal: React.FC = () => {
  const { bookingServiceTitle, closeBookingModal, submitQuote, t } = useApp();
  const [name, setName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [budgetRange, setBudgetRange] = useState('TZS 500,000 – 1,500,000');
  const [preferredContact, setPreferredContact] = useState<'WhatsApp' | 'Phone Call' | 'Email'>('WhatsApp');
  const [description, setDescription] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  const resetAndClose = () => {
    setSubmittedId(null);
    setErrors({});
    setName('');
    setBusinessName('');
    setEmail('');
    setPhone('');
    setDescription('');
    closeBookingModal();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = validateQuoteForm({
      name,
      businessName,
      email,
      phone,
      service: bookingServiceTitle ?? 'IT Service',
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
      service: bookingServiceTitle ?? 'IT Service',
      budgetRange,
      description: description.trim(),
      preferredContact,
    });
    setSubmittedId(quote.id);
  };

  const inputCls =
    'h-10 w-full rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-sm text-[#0A2540] placeholder:text-[#94A3B8] focus:bg-white focus:border-[#00D4FF] focus:outline-none focus:ring-2 focus:ring-[#00D4FF]/20';

  return (
    <AnimatePresence>
      {bookingServiceTitle && (
        <motion.div
          key="booking-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={resetAndClose}
          className="fixed inset-0 z-50 bg-[#0F172A]/45 backdrop-blur-xs"
        />
      )}
      {bookingServiceTitle && (
        <div
          key="booking-dialog-wrapper"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none"
        >
          <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={{ duration: 0.25, ease: EASE_ENGINEERING }}
              role="dialog"
              aria-modal="true"
              aria-label={t.services.modalTitle}
              className="pointer-events-auto w-full max-w-lg rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-2xl max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-start justify-between gap-4 border-b border-[#E2E8F0] pb-4 mb-5">
                <div>
                  <h2 className="text-base font-bold text-[#0A2540]">{t.services.modalTitle}</h2>
                  <p className="font-mono text-xs font-medium text-[#335C67] mt-1">{bookingServiceTitle}</p>
                </div>
                <button
                  type="button"
                  onClick={resetAndClose}
                  aria-label="Close booking modal"
                  className="rounded-md border border-[#E2E8F0] bg-[#F8FAFC] p-1.5 text-[#64748B] hover:text-[#0A2540]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {submittedId ? (
                <div className="py-6 space-y-4">
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="w-6 h-6 text-emerald-700 shrink-0" />
                    <div>
                      <p className="text-sm font-semibold text-[#0A2540]">Request received</p>
                      <p className="text-xs text-[#64748B]">
                        Reference ID: <span className="font-mono font-semibold text-[#0A2540]">{submittedId}</span>
                      </p>
                    </div>
                  </div>
                  <p className="text-xs text-[#64748B]">
                    Your request is now visible in Admin Quotes & Inquiries for review.
                  </p>
                  <button
                    type="button"
                    onClick={resetAndClose}
                    className="h-10 w-full rounded-md bg-[#0A2540] text-sm font-semibold text-[#F8FAFC] hover:bg-[#0F172A]"
                  >
                    Done
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-[#335C67] mb-1" htmlFor="bk-name">
                        Full Name *
                      </label>
                      <input
                        id="bk-name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className={inputCls}
                      />
                      {errors.name && <p className="mt-1 text-xs text-rose-600">{errors.name}</p>}
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#335C67] mb-1" htmlFor="bk-biz">
                        Business Name *
                      </label>
                      <input
                        id="bk-biz"
                        value={businessName}
                        onChange={(e) => setBusinessName(e.target.value)}
                        className={inputCls}
                      />
                      {errors.businessName && (
                        <p className="mt-1 text-xs text-rose-600">{errors.businessName}</p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-[#335C67] mb-1" htmlFor="bk-email">
                        Email *
                      </label>
                      <input
                        id="bk-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className={inputCls}
                      />
                      {errors.email && <p className="mt-1 text-xs text-rose-600">{errors.email}</p>}
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#335C67] mb-1" htmlFor="bk-phone">
                        Phone *
                      </label>
                      <input
                        id="bk-phone"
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
                      <label className="block text-xs font-medium text-[#335C67] mb-1" htmlFor="bk-budget">
                        Budget Range (TZS)
                      </label>
                      <select
                        id="bk-budget"
                        value={budgetRange}
                        onChange={(e) => setBudgetRange(e.target.value)}
                        className={inputCls}
                      >
                        <option>Under TZS 500,000</option>
                        <option>TZS 500,000 – 1,500,000</option>
                        <option>TZS 1,500,000 – 3,500,000</option>
                        <option>TZS 3,500,000+</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#335C67] mb-1" htmlFor="bk-contact">
                        Preferred Contact
                      </label>
                      <select
                        id="bk-contact"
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
                    <label className="block text-xs font-medium text-[#335C67] mb-1" htmlFor="bk-desc">
                      Scope / Requirements *
                    </label>
                    <textarea
                      id="bk-desc"
                      rows={3}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Briefly describe your site, timeline, or demo needs..."
                      className="w-full rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-sm text-[#0A2540] placeholder:text-[#94A3B8] focus:bg-white focus:border-[#00D4FF] focus:outline-none focus:ring-2 focus:ring-[#00D4FF]/20"
                    />
                    {errors.description && (
                      <p className="mt-1 text-xs text-rose-600">{errors.description}</p>
                    )}
                  </div>

                  <button
                    type="submit"
                    className="mt-2 h-11 w-full rounded-md bg-[#00D4FF] text-sm font-semibold text-[#0A2540] hover:bg-[#00BFE6] transition-colors"
                  >
                    {t.services.submitBooking}
                  </button>
                </form>
              )}
            </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
