import { Outlet, useLocation } from "react-router";
import { Footer } from "./Footer";
import { Navbar } from "./Navbar";

export function PublicLayout() {
  const { pathname } = useLocation();

  return (
    <div className="min-h-screen bg-canvas pb-[calc(5.5rem+env(safe-area-inset-bottom))] lg:pb-0 lg:pt-[4.75rem]">
      <Navbar />
      <main id="main-content">
        <div key={pathname} className="page-enter">
          <Outlet />
        </div>
      </main>
      <Footer />
    </div>
  );
}
