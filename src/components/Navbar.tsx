import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Lock, Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { RoutePath } from '../types';
import { BrandMark } from './BrandMark';
import { EASE_ENGINEERING } from './MotionPrimitives';

export const Navbar: React.FC = () => {
  const {
    route,
    navigate,
    language,
    setLanguage,
    t,
    cartCount,
    openCart,
    store,
    currentCustomer,
  } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: { path: RoutePath; label: string }[] = [
    { path: '/', label: t.nav.home },
    { path: '/about', label: t.nav.about },
    { path: '/software', label: t.nav.software },
    { path: '/downloads', label: t.nav.downloads },
    { path: '/services', label: t.nav.services },
    { path: '/portfolio', label: t.nav.portfolio },
    { path: '/pricing', label: t.nav.pricing },
    { path: '/insights', label: t.nav.insights },
    { path: '/contact', label: t.nav.contact },
    { path: '/support', label: t.nav.support },
  ];

  const isActive = (path: RoutePath) => {
    if (path === '/') return route === '/';
    return route === path || route.startsWith(`${path}/`);
  };

  const handleNav = (path: RoutePath) => {
    navigate(path);
    setMobileOpen(false);
  };

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[#E2E8F0] bg-[#F8FAFC]/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1380px] items-center justify-between gap-4 px-4 sm:px-6">
          {/* Zone 1: Geometric SVG mark + single-line wordmark */}
          <button
            type="button"
            onClick={() => handleNav('/')}
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 text-left focus-visible:outline-2 focus-visible:outline-offset-4"
            aria-label="MRDATA TECH Home"
          >
            <BrandMark className="w-9 h-9 shrink-0" />
            <span className="text-[15px] font-bold tracking-tight text-[#0A2540]">
              {store.settings.brandName}
            </span>
          </button>

          {/* Zone 2: Desktop navigation links with shared-element layoutId indicator */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-1 xl:gap-1.5"
          >
            {navItems.map((item) => {
              const active = isActive(item.path);
              return (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => handleNav(item.path)}
                  className={`relative px-2 xl:px-2.5 py-1.5 text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                    active ? 'text-[#0A2540]' : 'text-[#64748B] hover:text-[#0A2540]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="nav-active-pill"
                      transition={{ duration: 0.28, ease: EASE_ENGINEERING }}
                      className="absolute inset-0 rounded-md bg-white border border-[#E2E8F0] shadow-xs"
                      style={{ zIndex: -1 }}
                    />
                  )}
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Language toggle, Cart, Admin lock, Primary CTA */}
          <div className="flex items-center gap-2 shrink-0">
            {/* EN / SW Toggle */}
            <div
              role="group"
              aria-label="Language switcher"
              className="hidden sm:flex items-center rounded-md border border-[#E2E8F0] bg-[#E2E8F0]/60 p-0.5"
            >
              {(['en', 'sw'] as const).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setLanguage(lang)}
                  className={`relative px-2 py-1 font-mono text-[11px] font-semibold uppercase whitespace-nowrap shrink-0 transition-colors ${
                    language === lang ? 'text-[#0A2540]' : 'text-[#64748B] hover:text-[#0A2540]'
                  }`}
                  aria-pressed={language === lang}
                >
                  {language === lang && (
                    <motion.span
                      layoutId="lang-active-pill"
                      transition={{ duration: 0.22, ease: EASE_ENGINEERING }}
                      className="absolute inset-0 rounded bg-white shadow-xs"
                      style={{ zIndex: 0 }}
                    />
                  )}
                  <span className="relative z-10">{lang}</span>
                </button>
              ))}
            </div>

            {/* Cart Button */}
            <button
              type="button"
              onClick={openCart}
              aria-label={`${t.nav.cart} (${cartCount})`}
              className="relative flex h-9 min-w-9 items-center justify-center gap-1.5 rounded-md border border-[#E2E8F0] bg-white px-2.5 text-[#0A2540] hover:border-[#94A3B8] transition-colors shrink-0"
            >
              <ShoppingBag className="w-4 h-4 text-[#335C67]" />
              <span className="font-mono text-xs font-semibold tabular-nums">{cartCount}</span>
            </button>

            {/* Customer Portal Icon */}
            <button
              type="button"
              onClick={() => handleNav(currentCustomer ? '/customer/dashboard' : '/customer/login')}
              aria-label={t.nav.portal}
              title={t.nav.portal}
              className={`hidden sm:flex h-9 w-9 items-center justify-center rounded-md border transition-colors shrink-0 ${
                route.startsWith('/customer')
                  ? 'border-[#00D4FF] bg-[#00D4FF]/15 text-[#0A2540]'
                  : 'border-[#E2E8F0] bg-white text-[#64748B] hover:text-[#0A2540] hover:border-[#94A3B8]'
              }`}
            >
              <User className="w-4 h-4" />
            </button>

            {/* Admin Lock Icon */}
            <button
              type="button"
              onClick={() => handleNav('/admin')}
              aria-label="Admin Dashboard"
              title={t.nav.admin}
              className={`hidden sm:flex h-9 w-9 items-center justify-center rounded-md border transition-colors shrink-0 ${
                route === '/admin'
                  ? 'border-[#00D4FF] bg-[#00D4FF]/15 text-[#0A2540]'
                  : 'border-[#E2E8F0] bg-white text-[#64748B] hover:text-[#0A2540] hover:border-[#94A3B8]'
              }`}
            >
              <Lock className="w-4 h-4" />
            </button>

            {/* Primary CTA */}
            <button
              type="button"
              onClick={() => handleNav('/pricing')}
              className="hidden sm:inline-flex h-9 items-center rounded-md bg-[#00D4FF] px-3.5 text-[13px] font-semibold text-[#0A2540] hover:bg-[#00BFE6] transition-colors whitespace-nowrap shrink-0"
            >
              {t.nav.getQuote}
            </button>

            {/* Mobile Hamburger */}
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="flex lg:hidden h-9 w-9 items-center justify-center rounded-md border border-[#E2E8F0] bg-white text-[#0A2540] shrink-0"
            >
              <Menu className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            key="mobile-nav-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 z-50 bg-[#0F172A]/45 backdrop-blur-xs lg:hidden"
          />
        )}
        {mobileOpen && (
          <motion.aside
            key="mobile-nav-panel"
            initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.28, ease: EASE_ENGINEERING }}
              aria-label="Mobile navigation"
              className="fixed right-0 top-0 bottom-0 z-50 flex w-[84vw] max-w-xs flex-col border-l border-[#E2E8F0] bg-[#F8FAFC] p-5 lg:hidden"
            >
              <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-4">
                <div className="flex items-center gap-2">
                  <BrandMark className="w-8 h-8" />
                  <span className="text-sm font-bold text-[#0A2540]">
                    {store.settings.brandName}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close navigation menu"
                  className="flex h-9 w-9 items-center justify-center rounded-md border border-[#E2E8F0] bg-white text-[#64748B] hover:text-[#0A2540]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="mt-4 flex flex-col gap-1 flex-1 overflow-y-auto">
                {navItems.map((item) => {
                  const active = isActive(item.path);
                  return (
                    <button
                      key={item.path}
                      type="button"
                      onClick={() => handleNav(item.path)}
                      className={`flex min-h-[44px] items-center rounded-md px-3 text-left text-sm font-medium transition-colors ${
                        active
                          ? 'bg-white text-[#0A2540] border border-[#E2E8F0] shadow-xs'
                          : 'text-[#64748B] hover:bg-white hover:text-[#0A2540]'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => handleNav('/track')}
                  className="mt-2 flex min-h-[44px] items-center gap-2 rounded-md border border-[#E2E8F0] bg-white px-3 text-left text-sm font-medium text-[#335C67] hover:text-[#0A2540]"
                >
                  <Search className="w-4 h-4" />
                  {t.nav.track}
                </button>
                <button
                  type="button"
                  onClick={() => handleNav(currentCustomer ? '/customer/dashboard' : '/customer/login')}
                  className="flex min-h-[44px] items-center gap-2 rounded-md border border-[#E2E8F0] bg-white px-3 text-left text-sm font-medium text-[#335C67] hover:text-[#0A2540]"
                >
                  <User className="w-4 h-4" />
                  {t.nav.portal}
                </button>
                <button
                  type="button"
                  onClick={() => handleNav('/admin')}
                  className="flex min-h-[44px] items-center gap-2 rounded-md border border-[#E2E8F0] bg-white px-3 text-left text-sm font-medium text-[#335C67] hover:text-[#0A2540]"
                >
                  <Lock className="w-4 h-4" />
                  {t.nav.admin}
                </button>
              </div>

              <div className="border-t border-[#E2E8F0] pt-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-[#64748B]">Language</span>
                  <div className="flex items-center rounded-md border border-[#E2E8F0] bg-[#E2E8F0]/60 p-0.5">
                    {(['en', 'sw'] as const).map((lang) => (
                      <button
                        key={lang}
                        type="button"
                        onClick={() => setLanguage(lang)}
                        className={`px-3 py-1 font-mono text-xs font-semibold uppercase rounded ${
                          language === lang ? 'bg-white text-[#0A2540] shadow-xs' : 'text-[#64748B]'
                        }`}
                      >
                        {lang}
                      </button>
                    ))}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleNav('/pricing')}
                  className="flex h-11 w-full items-center justify-center rounded-md bg-[#00D4FF] text-sm font-semibold text-[#0A2540] hover:bg-[#00BFE6]"
                >
                  {t.nav.getQuote}
                </button>
              </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
};
