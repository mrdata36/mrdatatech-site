import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEMO_ADMIN_EMAIL,
  DEMO_ADMIN_PIN,
  MrDataStoreService,
  type StorageAdapter,
} from './store';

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

test('store service persists orders, quotes, tickets, products, and settings', () => {
  const service = new MrDataStoreService(new MemoryStorage());
  let state = service.loadState();
  assert.equal(state.products.length, 3);
  assert.equal(state.orders.length, 0);

  // Create order & verify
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
  assert.equal(orderRes.order.totalTzs, 1650000);
  assert.equal(orderRes.order.status, 'Pending');

  state = service.updateOrderStatus(state, orderRes.order.id, 'Verified');
  assert.equal(service.loadState().orders[0].status, 'Verified');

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
  assert.equal(service.loadState().quotes[0].internalNotes, 'Sent TZS 1.45M proposal.');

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

  // Update settings live
  state = service.updateSettings(state, {
    ...state.settings,
    whatsappNumber: '+255 712 111 222',
  });
  assert.equal(service.loadState().settings.whatsappNumber, '+255 712 111 222');

  // Demo admin login check
  assert.equal(service.loginAdmin('wrong@email.com', '0000'), false);
  assert.equal(service.loginAdmin(DEMO_ADMIN_EMAIL, DEMO_ADMIN_PIN), true);
  assert.equal(service.isAdminAuthenticated(), true);
  service.logoutAdmin();
  assert.equal(service.isAdminAuthenticated(), false);
});
