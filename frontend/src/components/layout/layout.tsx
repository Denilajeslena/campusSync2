import Navbar from "./navbar";
import { useAuthStore } from "@/lib/authStore";
import { useLocation } from "wouter";

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const role = useAuthStore((state) => state.role);
  const [location] = useLocation();

  // Hide navbar on auth page and club admin pages (they have their own navbar)
  const showNavbar = location !== "/auth" && location !== "/login" && !location.startsWith("/club/") && !location.startsWith("/super-admin/");

  // Home page controls its own spacing
  const isHomePage = location === "/";

  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      {showNavbar && <Navbar />}

      <main className={showNavbar && !isHomePage ? "pt-24" : ""}>
        {children}
      </main>
    </div>
  );
}
