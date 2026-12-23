import React from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';
import { ServiceBookingModal } from './components/ServiceBookingModal';
import { PageTransition } from './components/MotionPrimitives';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { SoftwarePage } from './pages/SoftwarePage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { ServicesPage } from './pages/ServicesPage';
import { PortfolioPage } from './pages/PortfolioPage';
import { PricingPage } from './pages/PricingPage';
import { ContactPage } from './pages/ContactPage';
import { SupportPage } from './pages/SupportPage';
import { AdminPage } from './pages/AdminPage';

const AppShell: React.FC = () => {
  const { route, toast } = useApp();

  const renderPage = () => {
    if (route === '/') return <HomePage />;
    if (route === '/about') return <AboutPage />;
    if (route === '/software') return <SoftwarePage />;
    if (route.startsWith('/software/')) {
      return <ProductDetailPage slug={route.replace('/software/', '')} />;
    }
    if (route === '/services') return <ServicesPage />;
    if (route === '/portfolio') return <PortfolioPage />;
    if (route === '/pricing') return <PricingPage />;
    if (route === '/contact') return <ContactPage />;
    if (route === '/support') return <SupportPage />;
    if (route === '/admin') return <AdminPage />;
    return <HomePage />;
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0A2540]">
      <Navbar />
      <main className="flex-1">
        <AnimatePresence mode="wait">
          <PageTransition routeKey={route}>{renderPage()}</PageTransition>
        </AnimatePresence>
      </main>
      <Footer />
      <CartDrawer />
      <ServiceBookingModal />

      {/* Transient toast feedback */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            role="status"
            aria-live="polite"
            className="fixed bottom-5 left-5 z-[60] rounded-lg border border-[#00D4FF]/50 bg-[#0F172A] px-4 py-2.5 text-xs font-medium text-[#F8FAFC] shadow-lg"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AppProvider>
        <AppShell />
      </AppProvider>
    </MotionConfig>
  );
}
