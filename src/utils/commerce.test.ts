import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildWhatsAppUrl,
  calculateCartTotal,
  formatTZS,
  generateTrackingId,
  sanitizeWhatsAppNumber,
  validateCheckoutForm,
  validateQuoteForm,
  validateTicketForm,
} from './commerce';

test('formatTZS formats valid numbers and guards invalid values', () => {
  assert.equal(formatTZS(850000), 'TZS 850,000');
  assert.equal(formatTZS(1650000.6), 'TZS 1,650,001');
  assert.equal(formatTZS(Number.NaN), 'TZS 0');
});

test('sanitizeWhatsAppNumber strips non-digits and falls back safely', () => {
  assert.equal(sanitizeWhatsAppNumber('+255 712 345 678'), '255712345678');
  assert.equal(sanitizeWhatsAppNumber('+255 XXX XXX XXX'), '255000000000');
});

test('buildWhatsAppUrl encodes software name, tier, and TZS price', () => {
  const url = buildWhatsAppUrl({
    phone: '+255 712 345 678',
    itemName: 'Pharmacy Management System',
    tierLabel: 'Multi-Branch',
    priceTzs: 1650000,
    language: 'en',
  });
  assert.ok(url.startsWith('https://wa.me/255712345678?text='));
  const decoded = decodeURIComponent(url.split('?text=')[1]);
  assert.ok(decoded.includes('Pharmacy Management System'));
  assert.ok(decoded.includes('Multi-Branch'));
  assert.ok(decoded.includes('TZS 1,650,000'));
});

test('calculateCartTotal sums base license, annual support add-on, and quantity', () => {
  const total = calculateCartTotal([
    {
      productId: 'p1',
      productSlug: 'pharmacy',
      productName: 'Pharmacy Management System',
      tierKey: 'single',
      tierLabel: 'Single Branch',
      unitPriceTzs: 850000,
      quantity: 2,
      includeAnnualSupport: true,
      annualSupportTzs: 250000,
    },
    {
      productId: 'p2',
      productSlug: 'business',
      productName: 'Business Management System',
      tierKey: 'single',
      tierLabel: 'Single Shop',
      unitPriceTzs: 750000,
      quantity: 1,
      includeAnnualSupport: false,
      annualSupportTzs: 220000,
    },
  ]);
  assert.equal(total, (850000 + 250000) * 2 + 750000);
});

test('generateTrackingId uses requested prefix', () => {
  const orderId = generateTrackingId('MDT', 1700000123456);
  assert.ok(/^MDT-23456[A-Z0-9]{4}$/.test(orderId));
});

test('validation helpers catch missing fields and accept valid inputs', () => {
  const badCheckout = validateCheckoutForm({
    customerName: '',
    businessName: '',
    email: 'bad-email',
    phone: '123',
    paymentMethod: 'M-Pesa',
    transactionRef: 'AB',
  });
  assert.equal(badCheckout.valid, false);
  assert.ok(badCheckout.errors.customerName);
  assert.ok(badCheckout.errors.email);
  assert.ok(badCheckout.errors.transactionRef);

  const okCheckout = validateCheckoutForm({
    customerName: 'Amina Juma',
    businessName: 'CarePlus Pharmacy',
    email: 'amina@careplus.tz',
    phone: '+255712345678',
    paymentMethod: 'M-Pesa',
    transactionRef: 'MPESA998877',
  });
  assert.equal(okCheckout.valid, true);

  const badQuote = validateQuoteForm({
    name: 'Test',
    businessName: 'Biz',
    email: 'test@biz.tz',
    phone: '0712345678',
    service: 'Software Development',
    budgetRange: 'TZS 1M - 3M',
    description: 'short',
  });
  assert.equal(badQuote.valid, false);
  assert.ok(badQuote.errors.description);

  const okTicket = validateTicketForm({
    name: 'John',
    email: 'john@school.tz',
    phone: '0755123456',
    productOrService: 'School Management System',
    subject: 'Printer setup',
    message: 'Need assistance configuring our thermal receipt printer on LAN.',
  });
  assert.equal(okTicket.valid, true);
});
