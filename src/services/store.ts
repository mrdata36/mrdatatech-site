import {
  DEFAULT_SETTINGS,
  INITIAL_ARTICLES,
  INITIAL_CUSTOMERS,
  INITIAL_LICENSES,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
  INITIAL_PROJECTS,
  INITIAL_QUOTES,
  INITIAL_RELEASES,
  INITIAL_SERVICES,
  INITIAL_TICKETS,
} from '../data/seed';
import type {
  CartItem,
  CustomerAccount,
  InsightArticle,
  LicenseRecord,
  OrderRecord,
  OrderStatus,
  QuoteRecord,
  QuoteStatus,
  SiteSettings,
  SoftwareProduct,
  SoftwareRelease,
  StoreState,
  SupportTicket,
  TicketStatus,
} from '../types';
import {
  calculateCartTotal,
  generateLicenseKey,
  generateTrackingId,
  maxDevicesForLicenseType,
  productCodeFromName,
  tierToLicenseType,
} from '../utils/commerce';

import { constantTimeEqual, sha256Hex } from '../utils/sha256';

const STORAGE_KEY = 'mrdata_tech_store_v2';
const CART_KEY = 'mrdata_tech_cart_v1';
const AUTH_KEY = 'mrdata_tech_admin_session_v1';
const CUSTOMER_AUTH_KEY = 'mrdata_tech_customer_session_v1';

// Salted SHA-256 digests for client-side admin login (swap for server-side Sanctum/Firebase Auth in production)
const ADMIN_AUTH_SALT = 'mrdata-admin-salt-v1:';
const ADMIN_EMAIL_DIGEST = 'dd6751586c7e7e9f12fb77131daa36fea4fa6d53c6b723c612c3e111a131af13';
const ADMIN_PASSWORD_DIGEST = 'd9e9dd7bb342dda5d7f1575b515ee95e63fb967ced0e07a8449faf4486c0f521';

// Demo customer credentials clearly noted on the Customer Portal login screen
export const DEMO_CUSTOMER_EMAIL = 'demo@customer.tz';
export const DEMO_CUSTOMER_PASS = 'customer123';

export interface StorageAdapter {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

class BrowserStorageAdapter implements StorageAdapter {
  getItem(key: string): string | null {
    try {
      return typeof window !== 'undefined' ? window.localStorage.getItem(key) : null;
    } catch {
      return null;
    }
  }
  setItem(key: string, value: string): void {
    try {
      if (typeof window !== 'undefined') window.localStorage.setItem(key, value);
    } catch {
      // Ignore storage quota errors in restricted browsing contexts
    }
  }
  removeItem(key: string): void {
    try {
      if (typeof window !== 'undefined') window.localStorage.removeItem(key);
    } catch {
      // Ignore
    }
  }
}

export function createDefaultState(): StoreState {
  return {
    products: INITIAL_PRODUCTS,
    projects: INITIAL_PROJECTS,
    services: INITIAL_SERVICES,
    orders: INITIAL_ORDERS,
    quotes: INITIAL_QUOTES,
    tickets: INITIAL_TICKETS,
    licenses: INITIAL_LICENSES,
    releases: INITIAL_RELEASES,
    articles: INITIAL_ARTICLES,
    customers: INITIAL_CUSTOMERS,
    settings: DEFAULT_SETTINGS,
  };
}

export type LookupResult =
  | { kind: 'order'; record: OrderRecord }
  | { kind: 'quote'; record: QuoteRecord }
  | { kind: 'ticket'; record: SupportTicket }
  | null;

/**
 * Clean service layer backed by localStorage (swap adapter for Laravel REST API + MySQL later).
 */
export class MrDataStoreService {
  private storage: StorageAdapter;

  constructor(storage: StorageAdapter = new BrowserStorageAdapter()) {
    this.storage = storage;
  }

  private safeParse<T>(raw: string | null, fallback: T): T {
    if (!raw) return fallback;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return fallback;
    }
  }

  loadState(): StoreState {
    const fallback = createDefaultState();
    const parsed = this.safeParse<Partial<StoreState>>(this.storage.getItem(STORAGE_KEY), fallback);

    const rawProducts =
      Array.isArray(parsed.products) && parsed.products.length > 0 ? parsed.products : fallback.products;
    const defaultProductById = new Map(fallback.products.map((p) => [p.id, p]));
    const products = rawProducts.map((p) => {
      const def = defaultProductById.get(p.id);
      if (!def) return p;
      return {
        ...p,
        platform: p.platform ?? def.platform,
        fileSizeLabel: p.fileSizeLabel ?? def.fileSizeLabel,
        releaseNotesEn: p.releaseNotesEn ?? def.releaseNotesEn,
        releaseNotesSw: p.releaseNotesSw ?? def.releaseNotesSw,
        downloadUrl: p.downloadUrl ?? def.downloadUrl,
        downloadAccess: p.downloadAccess ?? def.downloadAccess,
      };
    });

    const rawServices =
      Array.isArray(parsed.services) && parsed.services.length > 0 ? parsed.services : fallback.services;
    const services = rawServices.some((s) => s.id === 'srv-graphics')
      ? rawServices
      : [...rawServices, ...fallback.services.filter((s) => s.id === 'srv-graphics')];

    const rawProjects =
      Array.isArray(parsed.projects) && parsed.projects.length > 0 ? parsed.projects : fallback.projects;
    const projects = rawProjects.some((p) => p.id === 'prj-graphics-branding')
      ? rawProjects
      : [...rawProjects, ...fallback.projects.filter((p) => p.id === 'prj-graphics-branding')];

    return {
      products,
      projects,
      services,
      orders: Array.isArray(parsed.orders) ? parsed.orders : fallback.orders,
      quotes: Array.isArray(parsed.quotes) ? parsed.quotes : fallback.quotes,
      tickets: Array.isArray(parsed.tickets) ? parsed.tickets : fallback.tickets,
      licenses: Array.isArray(parsed.licenses) ? parsed.licenses : fallback.licenses,
      releases: Array.isArray(parsed.releases) ? parsed.releases : fallback.releases,
      articles: Array.isArray(parsed.articles) ? parsed.articles : fallback.articles,
      customers: Array.isArray(parsed.customers) && parsed.customers.length > 0 ? parsed.customers : fallback.customers,
      settings: parsed.settings ? { ...DEFAULT_SETTINGS, ...parsed.settings } : DEFAULT_SETTINGS,
    };
  }

  saveState(state: StoreState): void {
    this.storage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  resetAll(): StoreState {
    const fresh = createDefaultState();
    this.saveState(fresh);
    return fresh;
  }

  // Cart persistence
  loadCart(): CartItem[] {
    const parsed = this.safeParse<CartItem[]>(this.storage.getItem(CART_KEY), []);
    return Array.isArray(parsed) ? parsed : [];
  }

  saveCart(items: CartItem[]): void {
    this.storage.setItem(CART_KEY, JSON.stringify(items));
  }

  clearCart(): void {
    this.storage.removeItem(CART_KEY);
  }

  // TODO: Backend API — Replace Admin demo PIN session with POST /api/admin/login (Laravel Sanctum)
  isAdminAuthenticated(): boolean {
    return this.storage.getItem(AUTH_KEY) === 'active';
  }

  loginAdmin(email: string, password: string): boolean {
    const emailDigest = sha256Hex(ADMIN_AUTH_SALT + email.trim().toLowerCase());
    const passwordDigest = sha256Hex(ADMIN_AUTH_SALT + password);
    const ok =
      constantTimeEqual(emailDigest, ADMIN_EMAIL_DIGEST) &&
      constantTimeEqual(passwordDigest, ADMIN_PASSWORD_DIGEST);
    if (ok) {
      this.storage.setItem(AUTH_KEY, 'active');
    }
    return ok;
  }

  logoutAdmin(): void {
    this.storage.removeItem(AUTH_KEY);
  }

  // TODO: Backend API — Replace Customer localStorage auth with POST /api/auth/register & /api/auth/login (Laravel Sanctum)
  getCustomerSessionId(): string | null {
    return this.storage.getItem(CUSTOMER_AUTH_KEY);
  }

  getCustomerSession(state: StoreState): CustomerAccount | null {
    const id = this.getCustomerSessionId();
    if (!id) return null;
    return state.customers.find((c) => c.id === id) ?? null;
  }

  registerCustomer(
    state: StoreState,
    payload: { fullName: string; businessName: string; email: string; phone: string; password: string }
  ): { state: StoreState; customer?: CustomerAccount; error?: string } {
    const normalizedEmail = payload.email.trim().toLowerCase();
    if (state.customers.some((c) => c.email.toLowerCase() === normalizedEmail)) {
      return { state, error: 'An account with this email already exists.' };
    }
    const customer: CustomerAccount = {
      id: `cust-${Date.now()}`,
      fullName: payload.fullName.trim(),
      businessName: payload.businessName.trim(),
      email: normalizedEmail,
      phone: payload.phone.trim(),
      // Demo only — hash on server with bcrypt/argon2 in Laravel
      passwordHash: payload.password,
      createdAt: new Date().toISOString(),
    };
    const next = { ...state, customers: [customer, ...state.customers] };
    this.saveState(next);
    this.storage.setItem(CUSTOMER_AUTH_KEY, customer.id);
    return { state: next, customer };
  }

  loginCustomer(state: StoreState, email: string, password: string): CustomerAccount | null {
    const normalized = email.trim().toLowerCase();
    const match = state.customers.find(
      (c) => c.email.toLowerCase() === normalized && c.passwordHash === password
    );
    if (!match) return null;
    this.storage.setItem(CUSTOMER_AUTH_KEY, match.id);
    return match;
  }

  logoutCustomer(): void {
    this.storage.removeItem(CUSTOMER_AUTH_KEY);
  }

  // Products CRUD
  // TODO: Backend API — Replace with /api/admin/products CRUD endpoints
  upsertProduct(state: StoreState, product: SoftwareProduct): StoreState {
    const exists = state.products.some((p) => p.id === product.id);
    const products = exists
      ? state.products.map((p) => (p.id === product.id ? product : p))
      : [product, ...state.products];
    const next = { ...state, products };
    this.saveState(next);
    return next;
  }

  deleteProduct(state: StoreState, productId: string): StoreState {
    const next = {
      ...state,
      products: state.products.filter((p) => p.id !== productId),
    };
    this.saveState(next);
    return next;
  }

  // Orders & Payment Verification
  // TODO: Backend API — Replace with POST /api/orders & payment verification webhook / notification trigger
  createOrder(
    state: StoreState,
    payload: Omit<OrderRecord, 'id' | 'createdAt' | 'status' | 'totalTzs' | 'timeline'>
  ): { state: StoreState; order: OrderRecord } {
    const nowIso = new Date().toISOString();
    const order: OrderRecord = {
      ...payload,
      id: generateTrackingId('ORD'),
      createdAt: nowIso,
      totalTzs: calculateCartTotal(payload.items),
      status: 'Payment Submitted',
      timeline: [
        {
          status: 'Payment Submitted',
          timestamp: nowIso,
          note: `Reference ${payload.transactionRef} submitted via ${payload.paymentMethod}.`,
        },
      ],
    };
    const next = { ...state, orders: [order, ...state.orders] };
    this.saveState(next);
    return { state: next, order };
  }

  // TODO: Backend API — Replace with POST /api/admin/orders/{id}/status + server-side license issuance & email/WhatsApp notifications
  updateOrderStatus(
    state: StoreState,
    orderId: string,
    status: OrderStatus,
    options?: { note?: string; rejectionReason?: string }
  ): { state: StoreState; issuedLicenses: LicenseRecord[] } {
    const targetOrder = state.orders.find((o) => o.id === orderId);
    if (!targetOrder) return { state, issuedLicenses: [] };

    const nowIso = new Date().toISOString();
    const issuedLicenses: LicenseRecord[] = [];
    let updatedLicenses = state.licenses;

    // Idempotent automatic license generation when payment is Verified
    if (status === 'Verified') {
      const existingForOrder = new Set(
        state.licenses.filter((l) => l.orderId === orderId).map((l) => `${l.productId}:${l.licenseType}`)
      );

      for (const item of targetOrder.items) {
        const licenseType = tierToLicenseType(item.tierKey);
        const signature = `${item.productId}:${licenseType}`;
        if (existingForOrder.has(signature)) continue;

        const code = productCodeFromName(item.productName);
        const expiry = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString();
        const lic: LicenseRecord = {
          id: `lic-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          licenseKey: generateLicenseKey(code),
          orderId: targetOrder.id,
          customerId: targetOrder.customerId,
          customerName: targetOrder.customerName,
          customerEmail: targetOrder.email,
          businessName: targetOrder.businessName,
          productId: item.productId,
          productName: item.productName,
          licenseType,
          status: 'Active',
          usedDevices: 0,
          maxDevices: maxDevicesForLicenseType(licenseType) * Math.max(1, item.quantity),
          issuedAt: nowIso,
          supportExpiryDate: expiry,
          notes: `Auto-issued upon payment verification for ${targetOrder.id}.`,
        };
        issuedLicenses.push(lic);
        existingForOrder.add(signature);
      }
      if (issuedLicenses.length > 0) {
        updatedLicenses = [...issuedLicenses, ...state.licenses];
      }
    }

    const timelineEntry = {
      status,
      timestamp: nowIso,
      note:
        options?.rejectionReason
          ? `Rejected: ${options.rejectionReason}`
          : options?.note ??
            (status === 'Verified' && issuedLicenses.length > 0
              ? `Payment verified; ${issuedLicenses.length} license key(s) issued.`
              : `Status updated to ${status}.`),
    };

    const next: StoreState = {
      ...state,
      licenses: updatedLicenses,
      orders: state.orders.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status,
              verifiedAt: status === 'Verified' ? nowIso : o.verifiedAt,
              rejectionReason: status === 'Rejected' ? options?.rejectionReason ?? o.rejectionReason : o.rejectionReason,
              timeline: [...(o.timeline ?? []), timelineEntry],
            }
          : o
      ),
    };
    this.saveState(next);
    return { state: next, issuedLicenses };
  }

  // Software Licensing Management
  // TODO: Backend API — Replace with /api/admin/licenses & server-side signed license verification endpoint
  issueManualLicense(
    state: StoreState,
    payload: {
      customerName: string;
      customerEmail: string;
      businessName: string;
      productId: string;
      productName: string;
      licenseType: LicenseRecord['licenseType'];
      maxDevices?: number;
      supportExpiryDate?: string;
      notes?: string;
    }
  ): { state: StoreState; license: LicenseRecord } {
    const matchedCustomer = state.customers.find(
      (c) => c.email.toLowerCase() === payload.customerEmail.trim().toLowerCase()
    );
    const license: LicenseRecord = {
      id: `lic-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      licenseKey: generateLicenseKey(productCodeFromName(payload.productName)),
      customerId: matchedCustomer?.id,
      customerName: payload.customerName.trim(),
      customerEmail: payload.customerEmail.trim().toLowerCase(),
      businessName: payload.businessName.trim(),
      productId: payload.productId,
      productName: payload.productName,
      licenseType: payload.licenseType,
      status: 'Active',
      usedDevices: 0,
      maxDevices: payload.maxDevices ?? maxDevicesForLicenseType(payload.licenseType),
      issuedAt: new Date().toISOString(),
      supportExpiryDate:
        payload.supportExpiryDate ?? new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
      notes: payload.notes?.trim() || 'Manually issued by Admin.',
    };
    const next = { ...state, licenses: [license, ...state.licenses] };
    this.saveState(next);
    return { state: next, license };
  }

  updateLicense(
    state: StoreState,
    licenseId: string,
    patch: Partial<Pick<LicenseRecord, 'status' | 'usedDevices' | 'maxDevices' | 'supportExpiryDate' | 'notes'>>
  ): StoreState {
    const next = {
      ...state,
      licenses: state.licenses.map((l) => (l.id === licenseId ? { ...l, ...patch } : l)),
    };
    this.saveState(next);
    return next;
  }

  renewLicense(state: StoreState, licenseId: string, addYears = 1): StoreState {
    const next = {
      ...state,
      licenses: state.licenses.map((l) => {
        if (l.id !== licenseId) return l;
        const baseTime = Math.max(Date.now(), new Date(l.supportExpiryDate).getTime() || Date.now());
        const extended = new Date(baseTime + addYears * 365 * 24 * 60 * 60 * 1000).toISOString();
        return { ...l, status: 'Active' as const, supportExpiryDate: extended };
      }),
    };
    this.saveState(next);
    return next;
  }

  resetLicenseDevices(state: StoreState, licenseId: string): StoreState {
    return this.updateLicense(state, licenseId, { usedDevices: 0 });
  }

  // Protected Download Center Releases CRUD
  // TODO: Backend API — Replace with /api/releases & signed temporary download URL endpoint (S3 / local disk)
  upsertRelease(state: StoreState, release: SoftwareRelease): StoreState {
    const exists = state.releases.some((r) => r.id === release.id);
    const releases = exists
      ? state.releases.map((r) => (r.id === release.id ? release : r))
      : [release, ...state.releases];
    const next = { ...state, releases };
    this.saveState(next);
    return next;
  }

  deleteRelease(state: StoreState, releaseId: string): StoreState {
    const next = {
      ...state,
      releases: state.releases.filter((r) => r.id !== releaseId),
    };
    this.saveState(next);
    return next;
  }

  // Knowledge Base / Insights Articles CRUD
  // TODO: Backend API — Replace with /api/articles public & admin CRUD endpoints
  upsertArticle(state: StoreState, article: InsightArticle): StoreState {
    const exists = state.articles.some((a) => a.id === article.id);
    const articles = exists
      ? state.articles.map((a) => (a.id === article.id ? article : a))
      : [article, ...state.articles];
    const next = { ...state, articles };
    this.saveState(next);
    return next;
  }

  deleteArticle(state: StoreState, articleId: string): StoreState {
    const next = {
      ...state,
      articles: state.articles.filter((a) => a.id !== articleId),
    };
    this.saveState(next);
    return next;
  }

  // Quotes & Inquiries
  // TODO: Backend API — Replace with /api/quotes & email/WhatsApp notification queue
  createQuote(
    state: StoreState,
    payload: Omit<QuoteRecord, 'id' | 'createdAt' | 'status' | 'internalNotes'>
  ): { state: StoreState; quote: QuoteRecord } {
    const quote: QuoteRecord = {
      ...payload,
      id: generateTrackingId('QTE'),
      createdAt: new Date().toISOString(),
      status: 'New',
      internalNotes: '',
    };
    const next = { ...state, quotes: [quote, ...state.quotes] };
    this.saveState(next);
    return { state: next, quote };
  }

  updateQuote(
    state: StoreState,
    quoteId: string,
    patch: { status?: QuoteStatus; internalNotes?: string }
  ): StoreState {
    const next = {
      ...state,
      quotes: state.quotes.map((q) => (q.id === quoteId ? { ...q, ...patch } : q)),
    };
    this.saveState(next);
    return next;
  }

  // Support Tickets
  // TODO: Backend API — Replace with /api/tickets & real-time notification dispatch
  createTicket(
    state: StoreState,
    payload: Omit<SupportTicket, 'id' | 'createdAt' | 'status'>
  ): { state: StoreState; ticket: SupportTicket } {
    const ticket: SupportTicket = {
      ...payload,
      id: generateTrackingId('TKT'),
      createdAt: new Date().toISOString(),
      status: 'Open',
    };
    const next = { ...state, tickets: [ticket, ...state.tickets] };
    this.saveState(next);
    return { state: next, ticket };
  }

  updateTicket(
    state: StoreState,
    ticketId: string,
    patch: { status?: TicketStatus; resolutionNote?: string }
  ): StoreState {
    const next = {
      ...state,
      tickets: state.tickets.map((t) => (t.id === ticketId ? { ...t, ...patch } : t)),
    };
    this.saveState(next);
    return next;
  }

  // Public Self-Service Lookup (ORD- / MDT- / QTE- / TKT-)
  // TODO: Backend API — Replace with GET /api/track/{reference}
  lookupById(state: StoreState, rawId: string): LookupResult {
    const id = rawId.trim().toUpperCase();
    if (!id) return null;
    const order = state.orders.find((o) => o.id.toUpperCase() === id);
    if (order) return { kind: 'order', record: order };
    const quote = state.quotes.find((q) => q.id.toUpperCase() === id);
    if (quote) return { kind: 'quote', record: quote };
    const ticket = state.tickets.find((t) => t.id.toUpperCase() === id);
    if (ticket) return { kind: 'ticket', record: ticket };
    return null;
  }

  // Settings
  updateSettings(state: StoreState, settings: SiteSettings): StoreState {
    const next = { ...state, settings };
    this.saveState(next);
    return next;
  }
}

export const storeService = new MrDataStoreService();
