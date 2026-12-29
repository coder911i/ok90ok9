import { Suspense, lazy } from "react";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { LanguageProvider } from "./context/LanguageContext";
import { StoreProvider, useStore } from "./context/StoreContext";
import { HomePage } from "./pages/HomePage";
const AboutUsPage = lazy(() => import("./pages/AboutUsPage").then((m) => ({ default: m.AboutUsPage })));
const AdminCmsPage = lazy(() => import("./pages/AdminCmsPage").then((m) => ({ default: m.AdminCmsPage })));
const AdminCustomersPage = lazy(() => import("./pages/AdminCustomersPage").then((m) => ({ default: m.AdminCustomersPage })));
const AdminDashboardPage = lazy(() => import("./pages/AdminDashboardPage").then((m) => ({ default: m.AdminDashboardPage })));
const AdminLoginPage = lazy(() => import("./pages/AdminLoginPage").then((m) => ({ default: m.AdminLoginPage })));
const AdminOrdersPage = lazy(() => import("./pages/AdminOrdersPage").then((m) => ({ default: m.AdminOrdersPage })));
const AdminPaymentsPage = lazy(() => import("./pages/AdminPaymentsPage").then((m) => ({ default: m.AdminPaymentsPage })));
const AdminProductsPage = lazy(() => import("./pages/AdminProductsPage").then((m) => ({ default: m.AdminProductsPage })));
const AdminReportsPage = lazy(() => import("./pages/AdminReportsPage").then((m) => ({ default: m.AdminReportsPage })));
const AdminSalesPage = lazy(() => import("./pages/AdminSalesPage").then((m) => ({ default: m.AdminSalesPage })));
const AdminSettingsPage = lazy(() => import("./pages/AdminSettingsPage").then((m) => ({ default: m.AdminSettingsPage })));
const ArticleDetailPage = lazy(() => import("./pages/ArticleDetailPage").then((m) => ({ default: m.ArticleDetailPage })));
const AuthPage = lazy(() => import("./pages/AuthPage").then((m) => ({ default: m.AuthPage })));
const CartCheckoutPage = lazy(() => import("./pages/CartCheckoutPage").then((m) => ({ default: m.CartCheckoutPage })));
const ConsultationPage = lazy(() => import("./pages/ConsultationPage").then((m) => ({ default: m.ConsultationPage })));
const ContactPage = lazy(() => import("./pages/ContactPage").then((m) => ({ default: m.ContactPage })));
const FaqPage = lazy(() => import("./pages/FaqPage").then((m) => ({ default: m.FaqPage })));
const JournalListingPage = lazy(() => import("./pages/JournalListingPage").then((m) => ({ default: m.JournalListingPage })));
const KundaliPage = lazy(() => import("./pages/KundaliPage").then((m) => ({ default: m.KundaliPage })));
const LegalPage = lazy(() => import("./pages/LegalPage").then((m) => ({ default: m.LegalPage })));
const NotFoundPage = lazy(() => import("./pages/NotFoundPage").then((m) => ({ default: m.NotFoundPage })));
const NumerologyVastuPage = lazy(() => import("./pages/NumerologyVastuPage").then((m) => ({ default: m.NumerologyVastuPage })));
const OrdersPage = lazy(() => import("./pages/OrdersPage").then((m) => ({ default: m.OrdersPage })));
const PaymentStatusPage = lazy(() => import("./pages/PaymentStatusPage").then((m) => ({ default: m.PaymentStatusPage })));
const ProductDetailPage = lazy(() => import("./pages/ProductDetailPage").then((m) => ({ default: m.ProductDetailPage })));
const ProductOnDemandPage = lazy(() => import("./pages/ProductOnDemandPage").then((m) => ({ default: m.ProductOnDemandPage })));
const ProfilePage = lazy(() => import("./pages/ProfilePage").then((m) => ({ default: m.ProfilePage })));
const ShopPage = lazy(() => import("./pages/ShopPage").then((m) => ({ default: m.ShopPage })));
const WishlistPage = lazy(() => import("./pages/WishlistPage").then((m) => ({ default: m.WishlistPage })));
const RouteFallback = () => <div className="min-h-screen flex flex-col items-center justify-center bg-[#f8f9fc] text-[#1f2937] px-6">
    <img src="/favicon.png" alt="AstroLogical Solutions" className="w-12 h-12 object-contain mb-4 opacity-90" />
    <div className="w-32 h-1 rounded-full bg-[#e5e7eb] overflow-hidden">
      <div className="h-full w-1/2 rounded-full bg-gradient-to-r from-[#d8b45b] to-[#009ca8] animate-pulse" />
    </div>
  </div>;
const AppRouter = () => {
  const { route } = useStore();
  const renderRoute = () => {
    switch (route) {
      case "auth":
        return <AuthPage />;
      case "payment-status":
        return <PaymentStatusPage />;
      case "not-found":
        return <NotFoundPage />;
      case "home":
        return <HomePage />;
      case "shop":
        return <ShopPage />;
      case "product":
        return <ProductDetailPage />;
      case "cart":
        return <CartCheckoutPage />;
      case "wishlist":
        return <WishlistPage />;
      case "orders":
        return <OrdersPage />;
      case "profile":
        return <ProfilePage />;
      case "contact":
        return <ContactPage />;
      case "faq":
        return <FaqPage />;
      case "astrology":
        return <ConsultationPage />;
      case "kundali":
        return <KundaliPage />;
      case "numerology":
      case "vastu":
        return <NumerologyVastuPage />;
      case "about":
        return <AboutUsPage />;
      case "product-on-demand":
        return <ProductOnDemandPage />;
      case "legal":
        return <LegalPage />;
      case "journal":
        return <JournalListingPage />;
      case "article":
        return <ArticleDetailPage />;
      case "admin-login":
        return <AdminLoginPage />;
      case "admin-dashboard":
        return <AdminDashboardPage />;
      case "admin-products":
        return <AdminProductsPage />;
      case "admin-sales":
        return <AdminSalesPage />;
      case "admin-orders":
        return <AdminOrdersPage />;
      case "admin-payments":
        return <AdminPaymentsPage />;
      case "admin-customers":
        return <AdminCustomersPage />;
      case "admin-cms":
        return <AdminCmsPage />;
      case "admin-reports":
        return <AdminReportsPage />;
      case "admin-settings":
        return <AdminSettingsPage />;
      default:
        return <NotFoundPage />;
    }
  };
  return <Suspense fallback={<RouteFallback />}>{renderRoute()}</Suspense>;
};
function App() {
  return <ErrorBoundary>
      <LanguageProvider>
        <StoreProvider>
          <AppRouter />
        </StoreProvider>
      </LanguageProvider>
    </ErrorBoundary>;
}
export {
  App as default
};
