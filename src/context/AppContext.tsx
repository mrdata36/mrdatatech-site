import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { getDictionary } from '../i18n/dictionary';
import { storeService } from '../services/store';
import type {
  CartItem,
  Language,
  OrderRecord,
  OrderStatus,
  PaymentMethod,
  QuoteRecord,
  QuoteStatus,
  RoutePath,
  SiteSettings,
  SoftwareProduct,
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
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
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
  }) => SupportTicket;
  updateTicket: (ticketId: string, patch: { status?: TicketStatus; resolutionNote?: string }) => void;
  upsertProduct: (product: SoftwareProduct) => void;
  deleteProduct: (productId: string) => void;
  updateSettings: (settings: SiteSettings) => void;
  resetStoreData: () => void;
  // Admin auth
  isAdminAuthed: boolean;
  loginAdmin: (email: string, pin: string) => boolean;
  logoutAdmin: () => void;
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
    '/services',
    '/portfolio',
    '/pricing',
    '/contact',
    '/support',
    '/admin',
  ];
  if (validStatic.includes(clean as RoutePath)) return clean as RoutePath;
  if (clean.startsWith('/software/') && clean.length > '/software/'.length) {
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
  const [bookingServiceTitle, setBookingServiceTitle] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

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
        items: cart,
      });
      setStore(res.state);
      clearCart();
      return res.order;
    },
    [cart, clearCart, store]
  );

  const updateOrderStatus = useCallback(
    (orderId: string, status: OrderStatus) => {
      setStore((prev) => storeService.updateOrderStatus(prev, orderId, status));
      showToast(`Order ${orderId} marked ${status}.`);
    },
    [showToast]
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
    }) => {
      const res = storeService.createTicket(store, payload);
      setStore(res.state);
      showToast(language === 'sw' ? `Tiketi imefunguliwa (${res.ticket.id}).` : `Support ticket created (${res.ticket.id}).`);
      return res.ticket;
    },
    [language, showToast, store]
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
      updateSettings,
      resetStoreData,
      isAdminAuthed,
      loginAdmin,
      logoutAdmin,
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
      updateSettings,
      resetStoreData,
      isAdminAuthed,
      loginAdmin,
      logoutAdmin,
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
