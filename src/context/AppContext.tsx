import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { getDictionary } from '../i18n/dictionary';
import { storeService } from '../services/store';
import type {
  CartItem,
  CustomerAccount,
  InsightArticle,
  Language,
  LicenseRecord,
  OrderRecord,
  OrderStatus,
  PaymentMethod,
  QuoteRecord,
  QuoteStatus,
  RoutePath,
  SiteSettings,
  SoftwareProduct,
  SoftwareRelease,
  StoreState,
  SupportTicket,
  TicketPriority,
  TicketStatus,
} from '../types';

interface AppContextValue {
  route: RoutePath;
  navigate: (path: RoutePath) => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  t: ReturnType<typeof getDictionary>;
  store: StoreState;
  cart: CartItem[];
  cartCount: number;
  isCartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addToCart: (item: CartItem) => void;
  removeFromCart: (productId: string, tierKey: CartItem['tierKey']) => void;
  updateCartQty: (productId: string, tierKey: CartItem['tierKey'], delta: number) => void;
  toggleCartSupport: (productId: string, tierKey: CartItem['tierKey']) => void;
  clearCart: () => void;
  // Service actions
  placeOrder: (payload: {
    customerName: string;
    businessName: string;
    email: string;
    phone: string;
    paymentMethod: PaymentMethod;
    transactionRef: string;
    notes?: string;
  }) => OrderRecord;
  updateOrderStatus: (
    orderId: string,
    status: OrderStatus,
    options?: { note?: string; rejectionReason?: string }
  ) => LicenseRecord[];
  submitQuote: (payload: {
    name: string;
    businessName: string;
    email: string;
    phone: string;
    service: string;
    budgetRange: string;
    description: string;
    preferredContact: QuoteRecord['preferredContact'];
  }) => QuoteRecord;
  updateQuote: (quoteId: string, patch: { status?: QuoteStatus; internalNotes?: string }) => void;
  submitTicket: (payload: {
    name: string;
    email: string;
    phone: string;
    productOrService: string;
    priority: TicketPriority;
    subject: string;
    message: string;
    customerId?: string;
  }) => SupportTicket;
  updateTicket: (ticketId: string, patch: { status?: TicketStatus; resolutionNote?: string }) => void;
  upsertProduct: (product: SoftwareProduct) => void;
  deleteProduct: (productId: string) => void;
  // Licenses
  issueManualLicense: (payload: {
    customerName: string;
    customerEmail: string;
    businessName: string;
    productId: string;
    productName: string;
    licenseType: LicenseRecord['licenseType'];
    maxDevices?: number;
    supportExpiryDate?: string;
    notes?: string;
  }) => LicenseRecord;
  updateLicense: (
    licenseId: string,
    patch: Partial<Pick<LicenseRecord, 'status' | 'usedDevices' | 'maxDevices' | 'supportExpiryDate' | 'notes'>>
  ) => void;
  renewLicense: (licenseId: string, addYears?: number) => void;
  resetLicenseDevices: (licenseId: string) => void;
  // Releases
  upsertRelease: (release: SoftwareRelease) => void;
  deleteRelease: (releaseId: string) => void;
  // Articles
  upsertArticle: (article: InsightArticle) => void;
  deleteArticle: (articleId: string) => void;
  // Settings
  updateSettings: (settings: SiteSettings) => void;
  resetStoreData: () => void;
  // Admin auth
  isAdminAuthed: boolean;
  loginAdmin: (email: string, pin: string) => boolean;
  logoutAdmin: () => void;
  // Customer auth
  currentCustomer: CustomerAccount | null;
  loginCustomer: (email: string, password: string) => CustomerAccount | null;
  registerCustomer: (payload: {
    fullName: string;
    businessName: string;
    email: string;
    phone: string;
    password: string;
  }) => { customer?: CustomerAccount; error?: string };
  logoutCustomer: () => void;
  // Quick service booking modal
  bookingServiceTitle: string | null;
  openBookingModal: (serviceTitle: string) => void;
  closeBookingModal: () => void;
  // Toast feedback
  toast: string | null;
  showToast: (message: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function normalizeRoute(pathname: string): RoutePath {
  const clean = pathname.replace(/\/+$/, '') || '/';
  const validStatic: RoutePath[] = [
    '/',
    '/about',
    '/software',
    '/downloads',
    '/services',
    '/portfolio',
    '/pricing',
    '/contact',
    '/support',
    '/track',
    '/insights',
    '/admin',
    '/customer/login',
    '/customer/register',
    '/customer/dashboard',
    '/customer/orders',
    '/customer/licenses',
    '/customer/downloads',
    '/customer/support',
  ];
  if (validStatic.includes(clean as RoutePath)) return clean as RoutePath;
  if (clean === '/customer') return '/customer/dashboard';
  if (clean.startsWith('/software/') && clean.length > '/software/'.length) {
    return clean as RoutePath;
  }
  if (clean.startsWith('/insights/') && clean.length > '/insights/'.length) {
    return clean as RoutePath;
  }
  return '/';
}

const LANG_KEY = 'mrdata_tech_lang_v1';

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [route, setRoute] = useState<RoutePath>(() =>
    typeof window !== 'undefined' ? normalizeRoute(window.location.pathname) : '/'
  );
  const [language, setLanguageState] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem(LANG_KEY);
      return saved === 'sw' ? 'sw' : 'en';
    } catch {
      return 'en';
    }
  });
  const [store, setStore] = useState<StoreState>(() => storeService.loadState());
  const [cart, setCart] = useState<CartItem[]>(() => storeService.loadCart());
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAdminAuthed, setIsAdminAuthed] = useState(() => storeService.isAdminAuthenticated());
  const [customerId, setCustomerId] = useState<string | null>(() => storeService.getCustomerSessionId());
  const [bookingServiceTitle, setBookingServiceTitle] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const currentCustomer = useMemo(
    () => (customerId ? store.customers.find((c) => c.id === customerId) ?? null : null),
    [customerId, store.customers]
  );

  const showToast = useCallback((message: string) => {
    setToast(message);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    const onPopState = () => setRoute(normalizeRoute(window.location.pathname));
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((path: RoutePath) => {
    const next = normalizeRoute(path);
    setRoute(next);
    if (typeof window !== 'undefined' && window.location.pathname !== next) {
      window.history.pushState({}, '', next);
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang);
    try {
      localStorage.setItem(LANG_KEY, lang);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    storeService.saveCart(cart);
  }, [cart]);

  const addToCart = useCallback(
    (incoming: CartItem) => {
      setCart((prev) => {
        const idx = prev.findIndex(
          (i) => i.productId === incoming.productId && i.tierKey === incoming.tierKey
        );
        if (idx >= 0) {
          const copy = [...prev];
          copy[idx] = {
            ...copy[idx],
            quantity: copy[idx].quantity + incoming.quantity,
            includeAnnualSupport: incoming.includeAnnualSupport || copy[idx].includeAnnualSupport,
          };
          return copy;
        }
        return [...prev, incoming];
      });
      setIsCartOpen(true);
      showToast(language === 'sw' ? `${incoming.productName} imeongezwa kikapuni.` : `Added ${incoming.productName} to cart.`);
    },
    [language, showToast]
  );

  const removeFromCart = useCallback((productId: string, tierKey: CartItem['tierKey']) => {
    setCart((prev) => prev.filter((i) => !(i.productId === productId && i.tierKey === tierKey)));
  }, []);

  const updateCartQty = useCallback((productId: string, tierKey: CartItem['tierKey'], delta: number) => {
    setCart((prev) =>
      prev.map((i) =>
        i.productId === productId && i.tierKey === tierKey
          ? { ...i, quantity: Math.max(1, i.quantity + delta) }
          : i
      )
    );
  }, []);

  const toggleCartSupport = useCallback((productId: string, tierKey: CartItem['tierKey']) => {
    setCart((prev) =>
      prev.map((i) =>
        i.productId === productId && i.tierKey === tierKey
          ? { ...i, includeAnnualSupport: !i.includeAnnualSupport }
          : i
      )
    );
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
    storeService.clearCart();
  }, []);

  const placeOrder = useCallback(
    (payload: {
      customerName: string;
      businessName: string;
      email: string;
      phone: string;
      paymentMethod: PaymentMethod;
      transactionRef: string;
      notes?: string;
    }) => {
      const res = storeService.createOrder(store, {
        ...payload,
        customerId: currentCustomer?.id,
        items: cart,
      });
      setStore(res.state);
      clearCart();
      return res.order;
    },
    [cart, clearCart, currentCustomer?.id, store]
  );

  const updateOrderStatus = useCallback(
    (orderId: string, status: OrderStatus, options?: { note?: string; rejectionReason?: string }) => {
      const res = storeService.updateOrderStatus(store, orderId, status, options);
      setStore(res.state);
      if (status === 'Verified' && res.issuedLicenses.length > 0) {
        showToast(`Order ${orderId} verified · ${res.issuedLicenses.length} license key(s) issued.`);
      } else {
        showToast(`Order ${orderId} marked ${status}.`);
      }
      return res.issuedLicenses;
    },
    [showToast, store]
  );

  const submitQuote = useCallback(
    (payload: {
      name: string;
      businessName: string;
      email: string;
      phone: string;
      service: string;
      budgetRange: string;
      description: string;
      preferredContact: QuoteRecord['preferredContact'];
    }) => {
      const res = storeService.createQuote(store, payload);
      setStore(res.state);
      showToast(language === 'sw' ? `Ombi la nukuu limetumwa (${res.quote.id}).` : `Quotation request submitted (${res.quote.id}).`);
      return res.quote;
    },
    [language, showToast, store]
  );

  const updateQuote = useCallback(
    (quoteId: string, patch: { status?: QuoteStatus; internalNotes?: string }) => {
      setStore((prev) => storeService.updateQuote(prev, quoteId, patch));
      showToast(`Quote ${quoteId} updated.`);
    },
    [showToast]
  );

  const submitTicket = useCallback(
    (payload: {
      name: string;
      email: string;
      phone: string;
      productOrService: string;
      priority: TicketPriority;
      subject: string;
      message: string;
      customerId?: string;
    }) => {
      const res = storeService.createTicket(store, {
        ...payload,
        customerId: payload.customerId ?? currentCustomer?.id,
      });
      setStore(res.state);
      showToast(language === 'sw' ? `Tiketi imefunguliwa (${res.ticket.id}).` : `Support ticket created (${res.ticket.id}).`);
      return res.ticket;
    },
    [currentCustomer?.id, language, showToast, store]
  );

  const updateTicket = useCallback(
    (ticketId: string, patch: { status?: TicketStatus; resolutionNote?: string }) => {
      setStore((prev) => storeService.updateTicket(prev, ticketId, patch));
      showToast(`Ticket ${ticketId} updated.`);
    },
    [showToast]
  );

  const upsertProduct = useCallback(
    (product: SoftwareProduct) => {
      setStore((prev) => storeService.upsertProduct(prev, product));
      showToast(`Saved "${product.name}".`);
    },
    [showToast]
  );

  const deleteProduct = useCallback(
    (productId: string) => {
      setStore((prev) => storeService.deleteProduct(prev, productId));
      showToast('Software entry deleted.');
    },
    [showToast]
  );

  const issueManualLicense = useCallback(
    (payload: {
      customerName: string;
      customerEmail: string;
      businessName: string;
      productId: string;
      productName: string;
      licenseType: LicenseRecord['licenseType'];
      maxDevices?: number;
      supportExpiryDate?: string;
      notes?: string;
    }) => {
      const res = storeService.issueManualLicense(store, payload);
      setStore(res.state);
      showToast(`Issued license ${res.license.licenseKey}.`);
      return res.license;
    },
    [showToast, store]
  );

  const updateLicense = useCallback(
    (
      licenseId: string,
      patch: Partial<Pick<LicenseRecord, 'status' | 'usedDevices' | 'maxDevices' | 'supportExpiryDate' | 'notes'>>
    ) => {
      setStore((prev) => storeService.updateLicense(prev, licenseId, patch));
      showToast('License updated.');
    },
    [showToast]
  );

  const renewLicense = useCallback(
    (licenseId: string, addYears = 1) => {
      setStore((prev) => storeService.renewLicense(prev, licenseId, addYears));
      showToast(`License support extended by ${addYears} year(s).`);
    },
    [showToast]
  );

  const resetLicenseDevices = useCallback(
    (licenseId: string) => {
      setStore((prev) => storeService.resetLicenseDevices(prev, licenseId));
      showToast('Device bindings reset to 0.');
    },
    [showToast]
  );

  const upsertRelease = useCallback(
    (release: SoftwareRelease) => {
      setStore((prev) => storeService.upsertRelease(prev, release));
      showToast(`Saved release ${release.version}.`);
    },
    [showToast]
  );

  const deleteRelease = useCallback(
    (releaseId: string) => {
      setStore((prev) => storeService.deleteRelease(prev, releaseId));
      showToast('Release deleted.');
    },
    [showToast]
  );

  const upsertArticle = useCallback(
    (article: InsightArticle) => {
      setStore((prev) => storeService.upsertArticle(prev, article));
      showToast(`Saved article "${article.titleEn}".`);
    },
    [showToast]
  );

  const deleteArticle = useCallback(
    (articleId: string) => {
      setStore((prev) => storeService.deleteArticle(prev, articleId));
      showToast('Article deleted.');
    },
    [showToast]
  );

  const updateSettings = useCallback(
    (settings: SiteSettings) => {
      setStore((prev) => storeService.updateSettings(prev, settings));
      showToast('Site settings saved live.');
    },
    [showToast]
  );

  const resetStoreData = useCallback(() => {
    const fresh = storeService.resetAll();
    setStore(fresh);
    showToast('Seed data restored.');
  }, [showToast]);

  const loginAdmin = useCallback((email: string, pin: string) => {
    const ok = storeService.loginAdmin(email, pin);
    setIsAdminAuthed(ok);
    return ok;
  }, []);

  const logoutAdmin = useCallback(() => {
    storeService.logoutAdmin();
    setIsAdminAuthed(false);
  }, []);

  const loginCustomer = useCallback(
    (email: string, password: string) => {
      const match = storeService.loginCustomer(store, email, password);
      if (match) setCustomerId(match.id);
      return match;
    },
    [store]
  );

  const registerCustomer = useCallback(
    (payload: {
      fullName: string;
      businessName: string;
      email: string;
      phone: string;
      password: string;
    }) => {
      const res = storeService.registerCustomer(store, payload);
      if (res.customer) {
        setStore(res.state);
        setCustomerId(res.customer.id);
      }
      return { customer: res.customer, error: res.error };
    },
    [store]
  );

  const logoutCustomer = useCallback(() => {
    storeService.logoutCustomer();
    setCustomerId(null);
  }, []);

  const cartCount = useMemo(() => cart.reduce((sum, i) => sum + i.quantity, 0), [cart]);
  const t = useMemo(() => getDictionary(language), [language]);

  const value = useMemo<AppContextValue>(
    () => ({
      route,
      navigate,
      language,
      setLanguage,
      t,
      store,
      cart,
      cartCount,
      isCartOpen,
      openCart: () => setIsCartOpen(true),
      closeCart: () => setIsCartOpen(false),
      addToCart,
      removeFromCart,
      updateCartQty,
      toggleCartSupport,
      clearCart,
      placeOrder,
      updateOrderStatus,
      submitQuote,
      updateQuote,
      submitTicket,
      updateTicket,
      upsertProduct,
      deleteProduct,
      issueManualLicense,
      updateLicense,
      renewLicense,
      resetLicenseDevices,
      upsertRelease,
      deleteRelease,
      upsertArticle,
      deleteArticle,
      updateSettings,
      resetStoreData,
      isAdminAuthed,
      loginAdmin,
      logoutAdmin,
      currentCustomer,
      loginCustomer,
      registerCustomer,
      logoutCustomer,
      bookingServiceTitle,
      openBookingModal: (serviceTitle: string) => setBookingServiceTitle(serviceTitle),
      closeBookingModal: () => setBookingServiceTitle(null),
      toast,
      showToast,
    }),
    [
      route,
      navigate,
      language,
      setLanguage,
      t,
      store,
      cart,
      cartCount,
      isCartOpen,
      addToCart,
      removeFromCart,
      updateCartQty,
      toggleCartSupport,
      clearCart,
      placeOrder,
      updateOrderStatus,
      submitQuote,
      updateQuote,
      submitTicket,
      updateTicket,
      upsertProduct,
      deleteProduct,
      issueManualLicense,
      updateLicense,
      renewLicense,
      resetLicenseDevices,
      upsertRelease,
      deleteRelease,
      upsertArticle,
      deleteArticle,
      updateSettings,
      resetStoreData,
      isAdminAuthed,
      loginAdmin,
      logoutAdmin,
      currentCustomer,
      loginCustomer,
      registerCustomer,
      logoutCustomer,
      bookingServiceTitle,
      toast,
      showToast,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
