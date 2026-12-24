import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEMO_CUSTOMER_EMAIL,
  DEMO_CUSTOMER_PASS,
  MrDataStoreService,
  type StorageAdapter,
} from './store';
import { sha256Hex } from '../utils/sha256';

class MemoryStorage implements StorageAdapter {
  private map = new Map<string, string>();
  getItem(key: string): string | null {
    return this.map.get(key) ?? null;
  }
  setItem(key: string, value: string): void {
    this.map.set(key, value);
  }
  removeItem(key: string): void {
    this.map.delete(key);
  }
}

test('store service handles orders, idempotent auto-licensing, rejection, quotes, tickets, and lookup', () => {
  const service = new MrDataStoreService(new MemoryStorage());
  let state = service.loadState();
  assert.equal(state.products.length, 3);
  const initialOrdersCount = state.orders.length;
  const initialLicensesCount = state.licenses.length;

  // Create order & verify (should auto-issue 1 license idempotently)
  const orderRes = service.createOrder(state, {
    customerName: 'Neema Paul',
    businessName: 'Afya Pharmacy',
    email: 'neema@afya.tz',
    phone: '0712000111',
    paymentMethod: 'M-Pesa',
    transactionRef: 'QK88776655',
    items: [
      {
        productId: 'prod-pharmacy',
        productSlug: 'pharmacy-management-system',
        productName: 'Pharmacy Management System',
        tierKey: 'multi',
        tierLabel: 'Multi-Branch',
        unitPriceTzs: 1650000,
        quantity: 1,
        includeAnnualSupport: false,
        annualSupportTzs: 480000,
      },
    ],
  });
  state = orderRes.state;
  assert.equal(state.orders.length, initialOrdersCount + 1);
  assert.equal(orderRes.order.totalTzs, 1650000);
  assert.equal(orderRes.order.status, 'Payment Submitted');
  assert.ok(orderRes.order.id.startsWith('ORD-'));

  const verified1 = service.updateOrderStatus(state, orderRes.order.id, 'Verified');
  state = verified1.state;
  assert.equal(verified1.issuedLicenses.length, 1);
  assert.match(verified1.issuedLicenses[0].licenseKey, /^MRDATA-PH-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/);
  assert.equal(service.loadState().orders[0].status, 'Verified');
  assert.equal(service.loadState().licenses.length, initialLicensesCount + 1);

  // Verifying again must NOT duplicate the license key
  const verified2 = service.updateOrderStatus(state, orderRes.order.id, 'Verified');
  state = verified2.state;
  assert.equal(verified2.issuedLicenses.length, 0);
  assert.equal(service.loadState().licenses.length, initialLicensesCount + 1);

  // Reject another order with reason
  const rejOrder = service.createOrder(state, {
    customerName: 'Test Buyer',
    businessName: 'Test Co',
    email: 'buyer@test.tz',
    phone: '0712111000',
    paymentMethod: 'M-Pesa',
    transactionRef: 'BADREF01',
    items: orderRes.order.items,
  });
  state = service.updateOrderStatus(rejOrder.state, rejOrder.order.id, 'Rejected', {
    rejectionReason: 'Reference not found in statement.',
  }).state;
  assert.equal(state.orders[0].status, 'Rejected');
  assert.equal(state.orders[0].rejectionReason, 'Reference not found in statement.');

  // Lookup by ID (case-insensitive)
  const hit = service.lookupById(state, orderRes.order.id.toLowerCase());
  assert.equal(hit?.kind, 'order');
  assert.equal(service.lookupById(state, 'DOES-NOT-EXIST'), null);

  // Device reset & renewal on issued license
  const issuedId = verified1.issuedLicenses[0].id;
  state = service.updateLicense(state, issuedId, { usedDevices: 2, status: 'Expired' });
  state = service.resetLicenseDevices(state, issuedId);
  assert.equal(state.licenses.find((l) => l.id === issuedId)?.usedDevices, 0);
  state = service.renewLicense(state, issuedId, 1);
  assert.equal(state.licenses.find((l) => l.id === issuedId)?.status, 'Active');

  // Create quote & update notes
  const quoteRes = service.createQuote(state, {
    name: 'Baraka Mussa',
    businessName: 'Kilimanjaro Hardware',
    email: 'baraka@kili.tz',
    phone: '0754999888',
    service: 'Business Management System',
    budgetRange: 'TZS 1M – 3M',
    description: 'Need inventory and multi-store transfer module for two shops.',
    preferredContact: 'WhatsApp',
  });
  state = service.updateQuote(quoteRes.state, quoteRes.quote.id, {
    status: 'Quoted',
    internalNotes: 'Sent TZS 1.45M proposal.',
  });
  assert.equal(service.loadState().quotes[0].status, 'Quoted');
  assert.equal(service.lookupById(state, quoteRes.quote.id)?.kind, 'quote');

  // Create ticket & resolve
  const ticketRes = service.createTicket(state, {
    name: 'Grace M.',
    email: 'grace@school.tz',
    phone: '0765111222',
    productOrService: 'School Management System',
    priority: 'Urgent',
    subject: 'Backup verification',
    message: 'Checking that automated nightly database backup completed cleanly.',
  });
  state = service.updateTicket(ticketRes.state, ticketRes.ticket.id, {
    status: 'Resolved',
    resolutionNote: 'Verified off-site backup archive integrity.',
  });
  assert.equal(service.loadState().tickets[0].status, 'Resolved');
  assert.equal(service.lookupById(state, ticketRes.ticket.id)?.kind, 'ticket');

  // Customer auth: demo login + register duplicate guard
  assert.equal(service.loginCustomer(state, DEMO_CUSTOMER_EMAIL, 'wrong'), null);
  const cust = service.loginCustomer(state, DEMO_CUSTOMER_EMAIL, DEMO_CUSTOMER_PASS);
  assert.ok(cust);
  assert.equal(service.getCustomerSession(state)?.email, DEMO_CUSTOMER_EMAIL);
  service.logoutCustomer();
  assert.equal(service.getCustomerSession(state), null);

  const dup = service.registerCustomer(state, {
    fullName: 'Dup',
    businessName: 'Dup Co',
    email: DEMO_CUSTOMER_EMAIL,
    phone: '0712000000',
    password: 'password123',
  });
  assert.ok(dup.error);

  const reg = service.registerCustomer(state, {
    fullName: 'Juma Ally',
    businessName: 'Juma Stores',
    email: 'juma@stores.tz',
    phone: '0755000111',
    password: 'secret',
  });
  assert.ok(reg.customer);
  state = reg.state;
  assert.equal(service.getCustomerSession(state)?.email, 'juma@stores.tz');

  // Update settings live (including maintenanceMode)
  state = service.updateSettings(state, {
    ...state.settings,
    whatsappNumber: '+255 712 111 222',
    maintenanceMode: true,
  });
  assert.equal(service.loadState().settings.whatsappNumber, '+255 712 111 222');
  assert.equal(service.loadState().settings.maintenanceMode, true);

  // Admin login rejects invalid credentials and old demo defaults
  assert.equal(service.loginAdmin('wrong@email.com', '0000'), false);
  assert.equal(service.loginAdmin('admin@mrdatatech.tz', '2026'), false);
  assert.equal(service.isAdminAuthenticated(), false);

  // Verify pure-TS SHA-256 matches standard NIST test vectors
  assert.equal(
    sha256Hex(''),
    'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855'
  );
  assert.equal(
    sha256Hex('abc'),
    'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad'
  );
});

test('store service migrates legacy persisted state with Graphics & Motion and download metadata', () => {
  const storage = new MemoryStorage();
  storage.setItem(
    'mrdata_tech_store_v2',
    JSON.stringify({
      services: [
        {
          id: 'srv-software',
          number: '01',
          titleEn: 'Software Development',
          titleSw: 'Uundaji wa Mifumo',
          taglineEn: 'Custom',
          taglineSw: 'Maalum',
          descriptionEn: 'Desc',
          descriptionSw: 'Maelezo',
          deliverablesEn: [],
          deliverablesSw: [],
          startingPriceTzs: 1500000,
          icon: 'code',
        },
      ],
      projects: [],
      products: [
        {
          id: 'prod-pharmacy',
          slug: 'pharmacy-management-system',
          name: 'Custom Pharmacy Name',
          nameSw: 'Famasia',
          category: 'Pharmacy',
          status: 'Available',
          version: 'Release 2.4',
          connectivity: 'Offline-First + Cloud Sync',
          summaryEn: 'Summary',
          summarySw: 'Muhtasari',
          descriptionEn: 'Desc',
          descriptionSw: 'Maelezo',
          highlightsEn: [],
          highlightsSw: [],
          featuresEn: [],
          featuresSw: [],
          requirementsEn: [],
          requirementsSw: [],
          tiers: [],
          faqs: [],
          previewVariant: 'pharmacy',
          featured: true,
        },
      ],
    })
  );

  const service = new MrDataStoreService(storage);
  const loaded = service.loadState();

  assert.ok(loaded.services.some((s) => s.id === 'srv-graphics'));
  assert.ok(loaded.projects.some((p) => p.category === 'Graphics & Motion'));
  const ph = loaded.products.find((p) => p.id === 'prod-pharmacy');
  assert.equal(ph?.name, 'Custom Pharmacy Name');
  assert.equal(ph?.platform, 'Windows / Linux / Offline');
  assert.equal(ph?.fileSizeLabel, '64 MB');
  assert.equal(ph?.downloadAccess, 'licensed');
});
