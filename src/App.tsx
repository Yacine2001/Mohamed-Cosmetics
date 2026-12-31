import { useEffect } from "react";
import { BrowserRouter, Outlet, Route, Routes, useLocation } from "react-router-dom";
import { StoreProvider } from "./store";
import { AnnouncementBar, Header } from "./components/Header";
import { Footer } from "./components/Footer";
import { BottomNav, FloatingSocial } from "./components/BottomNav";
import { CartDrawer } from "./components/CartDrawer";
import { CheckoutModal } from "./components/CheckoutModal";
import { Toast } from "./components/ui";
import { Storefront } from "./pages/Storefront";
import { ProductPage } from "./pages/ProductPage";
import { FavoritesPage } from "./pages/FavoritesPage";
import { Admin } from "./pages/Admin";

const ScrollManager = () => {
  const { pathname, hash, key } = useLocation();

  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, behavior: "auto" });
      return;
    }
    const id = hash.replace(/^#/, "").split("?")[0];
    let tries = 0;
    let timer = 0;
    const scroll = () => {
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      } else if (tries++ < 10) {
        timer = window.setTimeout(scroll, 60);
      }
    };
    timer = window.setTimeout(scroll, 40);
    return () => window.clearTimeout(timer);
  }, [pathname, hash, key]);

  return null;
};

const StoreLayout = () => (
  <div className="flex min-h-screen flex-col">
    <AnnouncementBar />
    <Header />
    <main className="pb-nav-safe flex-1">
      <Outlet />
    </main>
    <Footer />
    <BottomNav />
    <FloatingSocial />
  </div>
);

export const App = () => (
  <StoreProvider>
    <BrowserRouter>
      <ScrollManager />
      <Routes>
        <Route element={<StoreLayout />}>
          <Route path="/" element={<Storefront />} />
          <Route path="/produit/:id" element={<ProductPage />} />
          <Route path="/favoris" element={<FavoritesPage />} />
        </Route>
        <Route path="/admin" element={<Admin />} />
        <Route path="*" element={<Storefront />} />
      </Routes>
      <CartDrawer />
      <CheckoutModal />
      <Toast />
    </BrowserRouter>
  </StoreProvider>
);
