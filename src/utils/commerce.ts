import type { CartItem, LicenseRecord, OrderRecord, PaymentMethod } from '../types';

export function formatTZS(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `TZS ${safe.toLocaleString('en-US')}`;
}

export function formatDateShort(iso: string, locale: 'en' | 'sw' = 'en'): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString(locale === 'sw' ? 'sw-TZ' : 'en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function sanitizeWhatsAppNumber(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  return digits.length >= 9 ? digits : '255000000000';
}

export interface WhatsAppMessageInput {
  phone: string;
  itemName: string;
  tierLabel?: string;
  priceTzs?: number;
  language?: 'en' | 'sw';
  context?: 'software' | 'service' | 'quote' | 'general' | 'license' | 'creative';
}

export function buildWhatsAppUrl(input: WhatsAppMessageInput): string {
  const number = sanitizeWhatsAppNumber(input.phone);
  const lang = input.language ?? 'en';
  let text = '';

  if (input.context === 'service') {
    text =
      lang === 'sw'
        ? `Habari MRDATA TECH, ninahitaji maelezo au kuomba huduma ya: ${input.itemName}${input.priceTzs ? ` (kuanzia ${formatTZS(input.priceTzs)})` : ''}.`
        : `Hello MRDATA TECH, I would like to inquire about or book this service: ${input.itemName}${input.priceTzs ? ` (starting from ${formatTZS(input.priceTzs)})` : ''}.`;
  } else if (input.context === 'creative') {
    text =
      lang === 'sw'
        ? `Habari MRDATA TECH, ninahitaji huduma ya ubunifu (${input.itemName}) — Inkscape / Kdenlive${input.priceTzs ? ` (kuanzia ${formatTZS(input.priceTzs)})` : ''}. Tafadhali nitumie maelezo na muda wa kazi.`
        : `Hello MRDATA TECH, I would like to book a creative service: ${input.itemName} (Inkscape / Kdenlive)${input.priceTzs ? ` (starting from ${formatTZS(input.priceTzs)})` : ''}. Please share availability and pricing details.`;
  } else if (input.context === 'license') {
    const tierPart = input.tierLabel ? ` — ${input.tierLabel}` : '';
    const pricePart = typeof input.priceTzs === 'number' ? ` (${formatTZS(input.priceTzs)})` : '';
    text =
      lang === 'sw'
        ? `Habari MRDATA TECH, ninahitaji leseni / ufunguo wa uanzishaji (activation key) kwa ${input.itemName}${tierPart}${pricePart}. Tafadhali nielekeze hatua za malipo na upakuaji.`
        : `Hello MRDATA TECH, I would like to request a license / activation key for ${input.itemName}${tierPart}${pricePart}. Please guide me on payment and installer access.`;
  } else if (input.context === 'general') {
    text =
      lang === 'sw'
        ? `Habari MRDATA TECH, ninahitaji ushauri wa kiufundi au maelezo kuhusu suluhisho zenu.`
        : `Hello MRDATA TECH, I would like to discuss a software or IT infrastructure requirement.`;
  } else {
    const tierPart = input.tierLabel ? ` — ${input.tierLabel}` : '';
    const pricePart = typeof input.priceTzs === 'number' ? ` (${formatTZS(input.priceTzs)})` : '';
    text =
      lang === 'sw'
        ? `Habari MRDATA TECH, ninavutiwa na mfumo wa ${input.itemName}${tierPart}${pricePart}. Tafadhali nitumie maelezo zaidi na demo.`
        : `Hello MRDATA TECH, I am interested in ${input.itemName}${tierPart}${pricePart}. Please share more details or schedule a demo.`;
  }

  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}

/**
 * Returns true only for safe direct external download URLs (http/https).
 * Empty strings, `#` placeholders, or unsafe schemes return false so the UI shows the installer modal.
 */
export function isValidDirectDownloadUrl(url?: string): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  if (!trimmed || trimmed.startsWith('#')) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function calculateCartTotal(items: CartItem[]): number {
  return items.reduce((sum, item) => {
    const lineUnit =
      item.unitPriceTzs + (item.includeAnnualSupport ? item.annualSupportTzs : 0);
    return sum + Math.max(0, lineUnit) * Math.max(1, item.quantity);
  }, 0);
}

export function generateTrackingId(prefix: 'ORD' | 'MDT' | 'QTE' | 'TKT', now = Date.now()): string {
  const shortTime = String(now).slice(-5);
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `${prefix}-${shortTime}${rand}`;
}

/**
 * Generates a license key matching format: MRDATA-XX-XXXX-XXXX-XXXX
 * (Pure client-side helper; replace with cryptographically signed Laravel server issuance in production.)
 */
export function generateLicenseKey(productCode = 'SW', seed?: number): string {
  const code = productCode
    .replace(/[^A-Za-z0-9]/g, '')
    .toUpperCase()
    .slice(0, 2)
    .padEnd(2, 'X');
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let state = seed ?? Math.floor(Math.random() * 0xffffffff) ^ Date.now();
  const nextChar = () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return alphabet[state % alphabet.length];
  };
  const seg = () => `${nextChar()}${nextChar()}${nextChar()}${nextChar()}`;
  return `MRDATA-${code}-${seg()}-${seg()}-${seg()}`;
}

export function findDuplicateTransactionRef(
  orders: OrderRecord[],
  ref: string,
  excludeOrderId?: string
): OrderRecord | undefined {
  const normalized = ref.trim().toUpperCase();
  if (normalized.length < 5) return undefined;
  return orders.find(
    (o) =>
      o.id !== excludeOrderId &&
      o.status !== 'Cancelled' &&
      o.status !== 'Rejected' &&
      o.transactionRef.trim().toUpperCase() === normalized
  );
}

export function productCodeFromName(productName: string): string {
  const lower = productName.toLowerCase();
  if (lower.includes('pharmacy') || lower.includes('famasia')) return 'PH';
  if (lower.includes('school') || lower.includes('shule')) return 'SC';
  if (lower.includes('business') || lower.includes('biashara')) return 'BM';
  return productName.replace(/[^A-Za-z]/g, '').toUpperCase().slice(0, 2).padEnd(2, 'X');
}

export function tierToLicenseType(
  tierKey: 'single' | 'multi' | 'lifetime'
): LicenseRecord['licenseType'] {
  if (tierKey === 'single') return 'Single Branch';
  if (tierKey === 'multi') return 'Multi-Branch';
  return 'Lifetime';
}

export function maxDevicesForLicenseType(type: LicenseRecord['licenseType']): number {
  if (type === 'Single Branch') return 2;
  if (type === 'Multi-Branch') return 8;
  return 25;
}

export function isExpiringWithinDays(isoDate: string, days = 30, now = Date.now()): boolean {
  const target = new Date(isoDate).getTime();
  if (Number.isNaN(target)) return false;
  const diffDays = (target - now) / (1000 * 60 * 60 * 24);
  return diffDays >= 0 && diffDays <= days;
}

export function computeBusinessKpis(state: {
  orders: OrderRecord[];
  licenses: LicenseRecord[];
  quotes: { status: string }[];
}, now = Date.now()) {
  const pendingPaymentStatuses = new Set([
    'Pending',
    'Awaiting Payment',
    'Payment Submitted',
    'Under Verification',
  ]);
  const verifiedStatuses = new Set(['Verified', 'Delivered']);

  const pendingPaymentsCount = state.orders.filter((o) => pendingPaymentStatuses.has(o.status)).length;
  const pendingPaymentsTzs = state.orders
    .filter((o) => pendingPaymentStatuses.has(o.status))
    .reduce((sum, o) => sum + o.totalTzs, 0);
  const verifiedRevenueTzs = state.orders
    .filter((o) => verifiedStatuses.has(o.status))
    .reduce((sum, o) => sum + o.totalTzs, 0);
  const activeLicensesCount = state.licenses.filter((l) => l.status === 'Active').length;
  const expiringSupportCount = state.licenses.filter(
    (l) => l.status === 'Active' && isExpiringWithinDays(l.supportExpiryDate, 30, now)
  ).length;
  const openQuotesCount = state.quotes.filter((q) => q.status === 'New' || q.status === 'Reviewed').length;

  return {
    pendingPaymentsCount,
    pendingPaymentsTzs,
    verifiedRevenueTzs,
    activeLicensesCount,
    expiringSupportCount,
    openQuotesCount,
  };
}

export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateCheckoutForm(data: {
  customerName: string;
  businessName: string;
  email: string;
  phone: string;
  paymentMethod: PaymentMethod;
  transactionRef: string;
}): ValidationResult {
  const errors: Record<string, string> = {};
  if (!data.customerName.trim()) errors.customerName = 'Full name is required.';
  if (!data.businessName.trim()) errors.businessName = 'Business or organization name is required.';
  if (!EMAIL_RE.test(data.email.trim())) errors.email = 'Enter a valid email address.';
  if (data.phone.replace(/\D/g, '').length < 9) errors.phone = 'Enter a valid phone number.';
  if (!data.paymentMethod) errors.paymentMethod = 'Select a payment method.';
  if (data.transactionRef.trim().length < 5) {
    errors.transactionRef = 'Enter your payment transaction reference (min 5 characters).';
  }
  return { valid: Object.keys(errors).length === 0, errors };
}

export function validateQuoteForm(data: {
  name: string;
  businessName: string;
  email: string;
  phone: string;
  service: string;
  budgetRange: string;
  description: string;
}): ValidationResult {
  const errors: Record<string, string> = {};
  if (!data.name.trim()) errors.name = 'Full name is required.';
  if (!data.businessName.trim()) errors.businessName = 'Business name is required.';
  if (!EMAIL_RE.test(data.email.trim())) errors.email = 'Enter a valid email address.';
  if (data.phone.replace(/\D/g, '').length < 9) errors.phone = 'Enter a valid phone number.';
  if (!data.service.trim()) errors.service = 'Select a service category.';
  if (!data.budgetRange.trim()) errors.budgetRange = 'Select a budget range.';
  if (data.description.trim().length < 15) {
    errors.description = 'Please describe your project or requirements (at least 15 characters).';
  }
  return { valid: Object.keys(errors).length === 0, errors };
}

export function validateTicketForm(data: {
  name: string;
  email: string;
  phone: string;
  productOrService: string;
  subject: string;
  message: string;
}): ValidationResult {
  const errors: Record<string, string> = {};
  if (!data.name.trim()) errors.name = 'Name is required.';
  if (!EMAIL_RE.test(data.email.trim())) errors.email = 'Enter a valid email address.';
  if (data.phone.replace(/\D/g, '').length < 9) errors.phone = 'Enter a valid phone number.';
  if (!data.productOrService.trim()) errors.productOrService = 'Select a product or service.';
  if (data.subject.trim().length < 4) errors.subject = 'Enter a concise ticket subject.';
  if (data.message.trim().length < 15) {
    errors.message = 'Please describe the issue clearly (at least 15 characters).';
  }
  return { valid: Object.keys(errors).length === 0, errors };
}
