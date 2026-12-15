import { CardReturnPage } from './pages/CardReturnPage';
import { MobileSearchEntry, MobileSearchPage } from './components/MobileSearch';
import { PageMetadata } from './components/PageMetadata';
import { PageNavigationReveal, PageRouteSkeleton } from './components/SkeletonReveal';
import { lazy, Suspense, useEffect, useRef } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { LiveChat } from './components/LiveChat';
const CartPage = lazy(() => import('./pages/CartPage').then(module => ({ default: module.CartPage })));
const CheckoutPage = lazy(() => import('./pages/CheckoutPage').then(module => ({ default: module.CheckoutPage })));
const Home = lazy(() => import('./pages/Home').then(module => ({ default: module.Home })));
const Catalog = lazy(() => import('./pages/Catalog').then(module => ({ default: module.Catalog })));
const ProductDetail = lazy(() => import('./pages/ProductDetail').then(module => ({ default: module.ProductDetail })));
const DeliveryPaymentPage = lazy(() => import('./pages/DeliveryPaymentPage').then(module => ({ default: module.DeliveryPaymentPage })));
const ContactPage = lazy(() => import('./pages/ContactPage').then(module => ({ default: module.ContactPage })));
const AboutPage = lazy(() => import('./pages/AboutPage').then(module => ({ default: module.AboutPage })));
const FAQPage = lazy(() => import('./pages/FAQPage').then(module => ({ default: module.FAQPage })));
const TermsPage = lazy(() => import('./pages/TermsPage').then(module => ({ default: module.TermsPage })));
const PrivacyPage = lazy(() => import('./pages/PrivacyPage').then(module => ({ default: module.PrivacyPage })));
const DecemberPixPromo = lazy(() => import('./components/DecemberPixPromo').then(module => ({ default: module.DecemberPixPromo })));
const ThankYouPage = lazy(() => import('./pages/ThankYouPage').then(module => ({ default: module.ThankYouPage })));

import { CartProvider } from './context/CartProvider';
import { CurrencyProvider } from './context/CurrencyProvider';
import { LanguageProvider } from './context/LanguageProvider';
import { useLanguage } from './context/LanguageContext';
import { LanguageSuggestion } from './components/LanguageSuggestion';
import { CartDrawer } from './components/CartDrawer';
import { trackPageView } from './utils/pixel';
import { Analytics } from '@vercel/analytics/react';

// Scroll to top automatically when navigating to a new route & track SPA PageViews
function ScrollToTop() {
  const { pathname } = useLocation();
  const isFirstRender = useRef(true);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    trackPageView();
  }, [pathname]);

  return null;
}

function App() {
  return (
    <CurrencyProvider>
      <LanguageProvider>
        <CartProvider>
          <LocalizedRouter />
        </CartProvider>
      </LanguageProvider>
    </CurrencyProvider>
  );
}

// Cada idioma tem sua subpágina (/en, /es, /pt-pt). O basename faz todos os links internos
// ganharem o prefixo sozinhos; trocar de idioma remonta o roteador no endereço novo.
function LocalizedRouter() {
  const { basename } = useLanguage();
  return (
        <BrowserRouter basename={basename || undefined} key={basename || 'pt-BR'}>
          <ScrollToTop />
          <LanguageSuggestion />
          <MobileSearchEntry />
          <PageMetadata />
          <div className="flex flex-col min-h-screen bg-white text-slate-800 antialiased selection:bg-action-primary/10 selection:text-action-primary">
            {/* Sticky Header */}
            <Header />

            {/* Main Content Area */}
            <main className="flex-grow xl:pt-8">
              <PageNavigationReveal>
              <Suspense fallback={<PageRouteSkeleton />}>
              <Routes>
                <Route path="/buscar" element={<MobileSearchPage />} />
                <Route path="/carrinho" element={<CartPage />} />
                <Route path="/pagamento-cartao" element={<CardReturnPage />} />
                <Route path="/checkout" element={<CheckoutPage />} />
                <Route path="/" element={<Home />} />
                <Route path="/catalogo" element={<Catalog />} />
                <Route path="/produto/:slug" element={<ProductDetail />} />
                <Route path="/entrega-e-pagamento" element={<DeliveryPaymentPage />} />
                <Route path="/como-funciona" element={<DeliveryPaymentPage />} />
                <Route path="/contato" element={<ContactPage />} />
                <Route path="/suporte" element={<ContactPage />} />
                <Route path="/sobre-nos" element={<AboutPage />} />
                <Route path="/faq" element={<FAQPage />} />
                <Route path="/termos" element={<TermsPage />} />
                <Route path="/privacidade" element={<PrivacyPage />} />
                <Route path="/obrigado" element={<ThankYouPage />} />

                {/* Fallback route - redirect to home */}
                <Route path="*" element={<Home />} />
              </Routes>
              </Suspense>
              </PageNavigationReveal>
            </main>

            {/* Footer */}
            <Footer />
            <CartDrawer />
            <LiveChat />
            <Suspense fallback={null}><DecemberPixPromo /></Suspense>

            {/* Cart Drawer */}

            <Analytics />
          </div>
        </BrowserRouter>
  );
}

export default App;
