import type { CartItem, PaymentMethod } from '../types';

export function formatTZS(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `TZS ${safe.toLocaleString('en-US')}`;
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
  context?: 'software' | 'service' | 'quote' | 'general';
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

export function calculateCartTotal(items: CartItem[]): number {
  return items.reduce((sum, item) => {
    const lineUnit =
      item.unitPriceTzs + (item.includeAnnualSupport ? item.annualSupportTzs : 0);
    return sum + Math.max(0, lineUnit) * Math.max(1, item.quantity);
  }, 0);
}

export function generateTrackingId(prefix: 'MDT' | 'QTE' | 'TKT', now = Date.now()): string {
  const shortTime = String(now).slice(-5);
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `${prefix}-${shortTime}${rand}`;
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
