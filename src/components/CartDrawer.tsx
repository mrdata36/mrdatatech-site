import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, ArrowLeft, CheckCircle2, Minus, Plus, Printer, Search, Trash2, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { OrderRecord, PaymentMethod } from '../types';
import {
  calculateCartTotal,
  findDuplicateTransactionRef,
  formatTZS,
  validateCheckoutForm,
} from '../utils/commerce';
import { EASE_ENGINEERING } from './MotionPrimitives';
import { InvoiceModal } from './InvoiceModal';

const PAYMENT_METHODS: PaymentMethod[] = [
  'M-Pesa',
  'Tigo Pesa / Mixx by Yas',
  'Airtel Money',
  'Bank Transfer',
];

export const CartDrawer: React.FC = () => {
  const {
    isCartOpen,
    closeCart,
    cart,
    removeFromCart,
    updateCartQty,
    toggleCartSupport,
    placeOrder,
    navigate,
    store,
    t,
    language,
  } = useApp();

  const [step, setStep] = useState<'cart' | 'checkout' | 'success'>('cart');
  const [placedOrder, setPlacedOrder] = useState<OrderRecord | null>(null);
  const [customerName, setCustomerName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('M-Pesa');
  const [transactionRef, setTransactionRef] = useState('');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [invoiceOrder, setInvoiceOrder] = useState<OrderRecord | null>(null);

  const totalTzs = calculateCartTotal(cart);
  const duplicateMatch = findDuplicateTransactionRef(store.orders, transactionRef);

  const handleClose = () => {
    closeCart();
    if (step === 'success') {
      setStep('cart');
      setPlacedOrder(null);
    }
  };

  const paymentInstructionFor = (method: PaymentMethod) => {
    const s = store.settings;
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

  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    const res = validateCheckoutForm({
      customerName,
      businessName,
      email,
      phone,
      paymentMethod,
      transactionRef,
    });
    if (!res.valid) {
      setErrors(res.errors);
      return;
    }
    setErrors({});
    const order = placeOrder({
      customerName: customerName.trim(),
      businessName: businessName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      paymentMethod,
      transactionRef: transactionRef.trim().toUpperCase(),
      notes: notes.trim() || undefined,
    });
    setPlacedOrder(order);
    setStep('success');
    setCustomerName('');
    setBusinessName('');
    setEmail('');
    setPhone('');
    setTransactionRef('');
    setNotes('');
  };

  const inputCls =
    'h-10 w-full rounded-md border border-[#E2E8F0] bg-white px-3 text-sm text-[#0A2540] placeholder:text-[#94A3B8] focus:border-[#00D4FF] focus:outline-none focus:ring-2 focus:ring-[#00D4FF]/20';

  return (
    <>
      <AnimatePresence>
        {isCartOpen && (
          <motion.div
            key="cart-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={handleClose}
            className="fixed inset-0 z-50 bg-[#0F172A]/45 backdrop-blur-xs"
          />
        )}
        {isCartOpen && (
          <motion.aside
            key="cart-panel"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.3, ease: EASE_ENGINEERING }}
            role="dialog"
            aria-modal="true"
            aria-label={t.cart.title}
            className="fixed right-0 top-0 bottom-0 z-50 flex w-full max-w-md flex-col border-l border-[#E2E8F0] bg-[#F8FAFC] shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-white px-5 py-4">
              <div className="flex items-center gap-2">
                {step === 'checkout' && (
                  <button
                    type="button"
                    onClick={() => setStep('cart')}
                    aria-label={t.cart.backToCart}
                    className="rounded-md p-1 text-[#64748B] hover:text-[#0A2540]"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                )}
                <h2 className="text-base font-bold text-[#0A2540]">
                  {step === 'cart'
                    ? t.cart.title
                    : step === 'checkout'
                      ? t.cart.checkoutTitle
                      : t.cart.orderSuccessTitle}
                </h2>
              </div>
              <button
                type="button"
                onClick={handleClose}
                aria-label="Close cart drawer"
                className="flex h-8 w-8 items-center justify-center rounded-md border border-[#E2E8F0] bg-[#F8FAFC] text-[#64748B] hover:text-[#0A2540]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-5 py-5">
              {step === 'cart' && (
                <>
                  {cart.length === 0 ? (
                    <div className="py-16 text-center space-y-4">
                      <p className="text-sm font-semibold text-[#0A2540]">{t.cart.empty}</p>
                      <p className="text-xs text-[#64748B]">{t.cart.emptyDesc}</p>
                      <button
                        type="button"
                        onClick={() => {
                          handleClose();
                          navigate('/software');
                        }}
                        className="inline-flex h-10 items-center rounded-md bg-[#00D4FF] px-4 text-sm font-semibold text-[#0A2540] hover:bg-[#00BFE6]"
                      >
                        {t.cart.browse}
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {cart.map((item) => {
                        const lineTotal =
                          (item.unitPriceTzs +
                            (item.includeAnnualSupport ? item.annualSupportTzs : 0)) *
                          item.quantity;
                        return (
                          <div
                            key={`${item.productId}-${item.tierKey}`}
                            className="rounded-lg border border-[#E2E8F0] bg-white p-4 space-y-3 shadow-xs"
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div>
                                <p className="text-sm font-semibold text-[#0A2540]">
                                  {item.productName}
                                </p>
                                <p className="font-mono text-[11px] text-[#335C67] mt-0.5">
                                  {item.tierLabel}
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => removeFromCart(item.productId, item.tierKey)}
                                aria-label={`${t.cart.remove} ${item.productName}`}
                                className="text-[#94A3B8] hover:text-rose-600 p-1"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>

                            <label className="flex items-center justify-between gap-2 text-xs text-[#335C67] cursor-pointer pt-1">
                              <span className="flex items-center gap-2">
                                <input
                                  type="checkbox"
                                  checked={item.includeAnnualSupport}
                                  onChange={() => toggleCartSupport(item.productId, item.tierKey)}
                                  className="rounded border-[#94A3B8] accent-[#0A2540]"
                                />
                                {t.cart.annualSupportAddon}
                              </span>
                              <span className="font-mono text-[11px] font-semibold tabular-nums text-[#0A2540]">
                                +{formatTZS(item.annualSupportTzs)}
                              </span>
                            </label>

                            <div className="flex items-center justify-between border-t border-[#E2E8F0] pt-3">
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => updateCartQty(item.productId, item.tierKey, -1)}
                                  aria-label="Decrease quantity"
                                  className="flex h-7 w-7 items-center justify-center rounded border border-[#E2E8F0] bg-[#F8FAFC] text-[#0A2540] hover:border-[#94A3B8]"
                                >
                                  <Minus className="w-3.5 h-3.5" />
                                </button>
                                <span className="font-mono text-xs font-semibold w-6 text-center tabular-nums text-[#0A2540]">
                                  {item.quantity}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => updateCartQty(item.productId, item.tierKey, 1)}
                                  aria-label="Increase quantity"
                                  className="flex h-7 w-7 items-center justify-center rounded border border-[#E2E8F0] bg-[#F8FAFC] text-[#0A2540] hover:border-[#94A3B8]"
                                >
                                  <Plus className="w-3.5 h-3.5" />
                                </button>
                              </div>
                              <span className="font-mono text-sm font-semibold text-[#0A2540] tabular-nums">
                                {formatTZS(lineTotal)}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </>
              )}

              {step === 'checkout' && (
                <form id="checkout-form" onSubmit={handleSubmitOrder} className="space-y-4" noValidate>
                  <div>
                    <label className="block text-xs font-medium text-[#335C67] mb-1.5" htmlFor="chk-name">
                      Full Name *
                    </label>
                    <input
                      id="chk-name"
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="e.g. Amina Juma"
                      className={inputCls}
                    />
                    {errors.customerName && (
                      <p className="mt-1 text-xs text-rose-600">{errors.customerName}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#335C67] mb-1.5" htmlFor="chk-biz">
                      Business / Organization *
                    </label>
                    <input
                      id="chk-biz"
                      type="text"
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                      placeholder="e.g. Uzima Pharmacy"
                      className={inputCls}
                    />
                    {errors.businessName && (
                      <p className="mt-1 text-xs text-rose-600">{errors.businessName}</p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-[#335C67] mb-1.5" htmlFor="chk-email">
                        Email *
                      </label>
                      <input
                        id="chk-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="name@company.tz"
                        className={inputCls}
                      />
                      {errors.email && (
                        <p className="mt-1 text-xs text-rose-600">{errors.email}</p>
                      )}
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#335C67] mb-1.5" htmlFor="chk-phone">
                        Phone / WhatsApp *
                      </label>
                      <input
                        id="chk-phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+255 7XX XXX XXX"
                        className={inputCls}
                      />
                      {errors.phone && (
                        <p className="mt-1 text-xs text-rose-600">{errors.phone}</p>
                      )}
                    </div>
                  </div>

                  {/* Payment Method Selection */}
                  <div>
                    <p className="text-xs font-medium text-[#335C67] mb-2">{t.cart.paymentMethod} *</p>
                    <div className="grid grid-cols-2 gap-2">
                      {PAYMENT_METHODS.map((method) => (
                        <button
                          key={method}
                          type="button"
                          onClick={() => setPaymentMethod(method)}
                          className={`rounded-md border px-3 py-2.5 text-left text-xs font-medium transition-colors ${
                            paymentMethod === method
                              ? 'border-[#00D4FF] bg-[#00D4FF]/10 text-[#0A2540] font-semibold'
                              : 'border-[#E2E8F0] bg-white text-[#64748B] hover:text-[#0A2540] hover:border-[#94A3B8]'
                          }`}
                        >
                          {method}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-lg border border-[#E2E8F0] bg-[#0F172A] p-3.5 space-y-1">
                    <p className="text-[11px] text-[#94A3B8]">{t.cart.paymentInstructions}</p>
                    <p className="font-mono text-xs text-[#00D4FF] break-words">
                      {paymentInstructionFor(paymentMethod)}
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#335C67] mb-1.5" htmlFor="chk-ref">
                      {t.cart.transactionRef} *
                    </label>
                    <input
                      id="chk-ref"
                      type="text"
                      value={transactionRef}
                      onChange={(e) => setTransactionRef(e.target.value)}
                      placeholder="e.g. MPESA998877"
                      className={`${inputCls} font-mono uppercase`}
                    />
                    {errors.transactionRef && (
                      <p className="mt-1 text-xs text-rose-600">{errors.transactionRef}</p>
                    )}
                    {duplicateMatch && (
                      <div className="mt-2 flex items-start gap-2 rounded-md border border-amber-300 bg-amber-50 px-3 py-2 text-[11px] text-amber-900">
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-700" />
                        <span>
                          {t.cart.duplicateRefWarning}{' '}
                          <strong className="font-mono">{duplicateMatch.id}</strong> ({duplicateMatch.status}).
                        </span>
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#335C67] mb-1.5" htmlFor="chk-notes">
                      Deployment Notes (Optional)
                    </label>
                    <textarea
                      id="chk-notes"
                      rows={2}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder={
                        language === 'sw'
                          ? 'Maelezo ya ziada ya ufungaji...'
                          : 'Preferred setup date or hardware details...'
                      }
                      className="w-full rounded-md border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#0A2540] placeholder:text-[#94A3B8] focus:border-[#00D4FF] focus:outline-none focus:ring-2 focus:ring-[#00D4FF]/20"
                    />
                  </div>
                </form>
              )}

              {step === 'success' && placedOrder && (
                <div className="py-8 space-y-5">
                  <div className="flex items-center gap-3 text-emerald-700">
                    <CheckCircle2 className="w-7 h-7 shrink-0" />
                    <div>
                      <h3 className="text-base font-bold text-[#0A2540]">
                        {t.cart.orderSuccessTitle}
                      </h3>
                      <p className="text-xs text-[#64748B]">{t.cart.orderSuccessDesc}</p>
                    </div>
                  </div>

                  <div className="rounded-lg border border-[#E2E8F0] bg-white p-4 space-y-3 shadow-xs">
                    <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-2">
                      <span className="text-xs text-[#64748B]">{t.cart.trackingId}</span>
                      <span className="font-mono text-sm font-bold text-[#0A2540] tabular-nums">
                        {placedOrder.id}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[#64748B]">Payment Method</span>
                      <span className="font-medium text-[#0A2540]">{placedOrder.paymentMethod}</span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[#64748B]">Reference</span>
                      <span className="font-mono font-medium text-[#0A2540]">{placedOrder.transactionRef}</span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[#64748B]">Total</span>
                      <span className="font-mono font-semibold text-[#0A2540] tabular-nums">
                        {formatTZS(placedOrder.totalTzs)}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    <button
                      type="button"
                      onClick={() => setInvoiceOrder(placedOrder)}
                      className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-md bg-[#00D4FF] text-sm font-semibold text-[#0A2540] hover:bg-[#00BFE6]"
                    >
                      <Printer className="w-4 h-4" />
                      {t.cart.viewInvoice}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        handleClose();
                        navigate('/track');
                      }}
                      className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-md border border-[#E2E8F0] bg-white text-sm font-semibold text-[#0A2540] hover:border-[#94A3B8]"
                    >
                      <Search className="w-4 h-4 text-[#335C67]" />
                      {t.cart.trackOrder}
                    </button>
                    <button
                      type="button"
                      onClick={handleClose}
                      className="flex h-10 w-full items-center justify-center rounded-md bg-[#0A2540] text-sm font-semibold text-[#F8FAFC] hover:bg-[#0F172A]"
                    >
                      {t.cart.continueBrowsing}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            {step !== 'success' && cart.length > 0 && (
              <div className="border-t border-[#E2E8F0] bg-white px-5 py-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-[#64748B]">{t.cart.subtotal}</span>
                  <span className="font-mono text-lg font-bold text-[#0A2540] tabular-nums">
                    {formatTZS(totalTzs)}
                  </span>
                </div>
                {step === 'cart' ? (
                  <button
                    key="btn-proceed-checkout"
                    type="button"
                    onClick={() => {
                      setErrors({});
                      setStep('checkout');
                    }}
                    className="flex h-11 w-full items-center justify-center rounded-md bg-[#00D4FF] text-sm font-semibold text-[#0A2540] hover:bg-[#00BFE6] transition-colors"
                  >
                    {t.cart.proceedCheckout}
                  </button>
                ) : (
                  <button
                    key="btn-confirm-order"
                    type="submit"
                    form="checkout-form"
                    className="flex h-11 w-full items-center justify-center rounded-md bg-[#00D4FF] text-sm font-semibold text-[#0A2540] hover:bg-[#00BFE6] transition-colors"
                  >
                    {t.cart.placeOrder}
                  </button>
                )}
              </div>
            )}
          </motion.aside>
        )}
      </AnimatePresence>
      <InvoiceModal order={invoiceOrder} onClose={() => setInvoiceOrder(null)} />
    </>
  );
};
