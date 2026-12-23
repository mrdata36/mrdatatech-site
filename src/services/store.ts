import {
  DEFAULT_SETTINGS,
  INITIAL_PRODUCTS,
  INITIAL_PROJECTS,
  INITIAL_SERVICES,
} from '../data/seed';
import type {
  CartItem,
  OrderRecord,
  OrderStatus,
  QuoteRecord,
  QuoteStatus,
  SiteSettings,
  SoftwareProduct,
  StoreState,
  SupportTicket,
  TicketStatus,
} from '../types';
import { calculateCartTotal, generateTrackingId } from '../utils/commerce';

const STORAGE_KEY = 'mrdata_tech_store_v1';
const CART_KEY = 'mrdata_tech_cart_v1';
const AUTH_KEY = 'mrdata_tech_admin_session_v1';

// Demo admin credentials clearly noted on the login screen
export const DEMO_ADMIN_EMAIL = 'admin@mrdatatech.tz';
export const DEMO_ADMIN_PIN = '2026';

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
    orders: [],
    quotes: [],
    tickets: [],
    settings: DEFAULT_SETTINGS,
  };
}

/**
 * Clean service layer backed by localStorage (swap adapter for Laravel/MySQL REST API later).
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
    return {
      products: Array.isArray(parsed.products) && parsed.products.length > 0 ? parsed.products : fallback.products,
      projects: Array.isArray(parsed.projects) && parsed.projects.length > 0 ? parsed.projects : fallback.projects,
      services: Array.isArray(parsed.services) && parsed.services.length > 0 ? parsed.services : fallback.services,
      orders: Array.isArray(parsed.orders) ? parsed.orders : [],
      quotes: Array.isArray(parsed.quotes) ? parsed.quotes : [],
      tickets: Array.isArray(parsed.tickets) ? parsed.tickets : [],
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

  // Auth demo session
  isAdminAuthenticated(): boolean {
    return this.storage.getItem(AUTH_KEY) === 'active';
  }

  loginAdmin(email: string, pin: string): boolean {
    const ok = email.trim().toLowerCase() === DEMO_ADMIN_EMAIL && pin.trim() === DEMO_ADMIN_PIN;
    if (ok) {
      this.storage.setItem(AUTH_KEY, 'active');
    }
    return ok;
  }

  logoutAdmin(): void {
    this.storage.removeItem(AUTH_KEY);
  }

  // Products CRUD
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

  // Orders
  createOrder(
    state: StoreState,
    payload: Omit<OrderRecord, 'id' | 'createdAt' | 'status' | 'totalTzs'>
  ): { state: StoreState; order: OrderRecord } {
    const order: OrderRecord = {
      ...payload,
      id: generateTrackingId('MDT'),
      createdAt: new Date().toISOString(),
      totalTzs: calculateCartTotal(payload.items),
      status: 'Pending',
    };
    const next = { ...state, orders: [order, ...state.orders] };
    this.saveState(next);
    return { state: next, order };
  }

  updateOrderStatus(state: StoreState, orderId: string, status: OrderStatus): StoreState {
    const next = {
      ...state,
      orders: state.orders.map((o) => (o.id === orderId ? { ...o, status } : o)),
    };
    this.saveState(next);
    return next;
  }

  // Quotes & Inquiries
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

  // Settings
  updateSettings(state: StoreState, settings: SiteSettings): StoreState {
    const next = { ...state, settings };
    this.saveState(next);
    return next;
  }
}

export const storeService = new MrDataStoreService();
