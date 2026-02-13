import Navbar from "./navbar";
import { useLocation, Outlet } from "react-router-dom";

export default function Layout() {
  const location = useLocation();

  // Hide navbar on auth page and club admin pages (they have their own navbar)
  const showNavbar = 
    location.pathname !== "/auth" && 
    location.pathname !== "/login" && 
    !location.pathname.startsWith("/club/") && 
    !location.pathname.startsWith("/super-admin/");

  // Home page controls its own spacing
  const isHomePage = location.pathname === "/";

  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      {showNavbar && <Navbar />}

      <main className={showNavbar && !isHomePage ? "pt-24" : ""}>
        <Outlet />
      </main>
    </div>
  );
}
