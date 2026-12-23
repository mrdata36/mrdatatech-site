import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildWhatsAppUrl,
  calculateCartTotal,
  computeBusinessKpis,
  findDuplicateTransactionRef,
  formatTZS,
  generateLicenseKey,
  generateTrackingId,
  isValidDirectDownloadUrl,
  sanitizeWhatsAppNumber,
  validateCheckoutForm,
  validateQuoteForm,
  validateTicketForm,
} from './commerce';
import { buildCsvString, escapeCsvCell } from './csv';
import type { LicenseRecord, OrderRecord } from '../types';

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

test('buildWhatsAppUrl supports license and creative contexts', () => {
  const licUrl = buildWhatsAppUrl({
    phone: '+255712345678',
    itemName: 'Pharmacy Management System',
    tierLabel: 'Single Branch',
    priceTzs: 850000,
    language: 'en',
    context: 'license',
  });
  const licText = decodeURIComponent(licUrl.split('?text=')[1]);
  assert.ok(licText.toLowerCase().includes('license'));
  assert.ok(licText.includes('Pharmacy Management System'));

  const creativeUrl = buildWhatsAppUrl({
    phone: '+255712345678',
    itemName: 'Graphics & Motion Branding',
    priceTzs: 180000,
    language: 'sw',
    context: 'creative',
  });
  const creativeText = decodeURIComponent(creativeUrl.split('?text=')[1]);
  assert.ok(creativeText.includes('Inkscape'));
  assert.ok(creativeText.includes('Kdenlive'));
});

test('isValidDirectDownloadUrl accepts http/https and rejects placeholders/unsafe schemes', () => {
  assert.equal(isValidDirectDownloadUrl('https://mrdatatech.co.tz/releases/app.exe'), true);
  assert.equal(isValidDirectDownloadUrl('http://example.com/setup.zip'), true);
  assert.equal(isValidDirectDownloadUrl(''), false);
  assert.equal(isValidDirectDownloadUrl('#download-placeholder'), false);
  assert.equal(isValidDirectDownloadUrl('javascript:alert(1)'), false);
  assert.equal(isValidDirectDownloadUrl('not-a-url'), false);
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
  const orderId = generateTrackingId('ORD', 1700000123456);
  assert.ok(/^ORD-23456[A-Z0-9]{4}$/.test(orderId));
});

test('generateLicenseKey produces MRDATA-XX-XXXX-XXXX-XXXX format', () => {
  const key = generateLicenseKey('PH', 42);
  assert.match(key, /^MRDATA-PH-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/);
});

test('findDuplicateTransactionRef detects active matches and ignores rejected/cancelled', () => {
  const baseOrders: OrderRecord[] = [
    {
      id: 'ORD-1',
      createdAt: '2026-01-01T00:00:00Z',
      customerName: 'A',
      businessName: 'B',
      email: 'a@b.tz',
      phone: '0712000000',
      paymentMethod: 'M-Pesa',
      transactionRef: 'MPESA12345',
      items: [],
      totalTzs: 100000,
      status: 'Payment Submitted',
    },
    {
      id: 'ORD-2',
      createdAt: '2026-01-01T00:00:00Z',
      customerName: 'C',
      businessName: 'D',
      email: 'c@d.tz',
      phone: '0712000001',
      paymentMethod: 'M-Pesa',
      transactionRef: 'REJECTED99',
      items: [],
      totalTzs: 100000,
      status: 'Rejected',
    },
  ];
  assert.equal(findDuplicateTransactionRef(baseOrders, ' mpesa12345 ')?.id, 'ORD-1');
  assert.equal(findDuplicateTransactionRef(baseOrders, 'mpesa12345', 'ORD-1'), undefined);
  assert.equal(findDuplicateTransactionRef(baseOrders, 'REJECTED99'), undefined);
});

test('computeBusinessKpis summarizes pending revenue, verified revenue, active & expiring licenses', () => {
  const now = new Date('2026-12-01T00:00:00Z').getTime();
  const orders: OrderRecord[] = [
    {
      id: 'ORD-1',
      createdAt: '2026-11-20T00:00:00Z',
      customerName: 'A',
      businessName: 'B',
      email: 'a@b.tz',
      phone: '0712000000',
      paymentMethod: 'M-Pesa',
      transactionRef: 'REF111',
      items: [],
      totalTzs: 500000,
      status: 'Verified',
    },
    {
      id: 'ORD-2',
      createdAt: '2026-11-25T00:00:00Z',
      customerName: 'A',
      businessName: 'B',
      email: 'a@b.tz',
      phone: '0712000000',
      paymentMethod: 'M-Pesa',
      transactionRef: 'REF222',
      items: [],
      totalTzs: 250000,
      status: 'Payment Submitted',
    },
  ];
  const licenses: LicenseRecord[] = [
    {
      id: 'l1',
      licenseKey: 'MRDATA-PH-1111-2222-3333',
      customerName: 'A',
      customerEmail: 'a@b.tz',
      businessName: 'B',
      productId: 'p1',
      productName: 'Pharmacy',
      licenseType: 'Single Branch',
      status: 'Active',
      usedDevices: 1,
      maxDevices: 2,
      issuedAt: '2026-01-01T00:00:00Z',
      supportExpiryDate: '2026-12-15T00:00:00Z',
    },
    {
      id: 'l2',
      licenseKey: 'MRDATA-BM-1111-2222-3333',
      customerName: 'A',
      customerEmail: 'a@b.tz',
      businessName: 'B',
      productId: 'p2',
      productName: 'Business',
      licenseType: 'Multi-Branch',
      status: 'Active',
      usedDevices: 1,
      maxDevices: 8,
      issuedAt: '2026-01-01T00:00:00Z',
      supportExpiryDate: '2027-06-01T00:00:00Z',
    },
  ];
  const kpis = computeBusinessKpis({ orders, licenses, quotes: [{ status: 'New' }, { status: 'Closed' }] }, now);
  assert.equal(kpis.verifiedRevenueTzs, 500000);
  assert.equal(kpis.pendingPaymentsCount, 1);
  assert.equal(kpis.pendingPaymentsTzs, 250000);
  assert.equal(kpis.activeLicensesCount, 2);
  assert.equal(kpis.expiringSupportCount, 1);
  assert.equal(kpis.openQuotesCount, 1);
});

test('CSV helpers properly quote commas, quotes, and newlines', () => {
  assert.equal(escapeCsvCell('hello, "world"'), '"hello, ""world"""');
  assert.equal(escapeCsvCell('plain'), 'plain');
  const csv = buildCsvString(['ID', 'Note'], [['ORD-1', 'Line 1\nLine 2']]);
  assert.equal(csv, 'ID,Note\r\nORD-1,"Line 1\nLine 2"');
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
