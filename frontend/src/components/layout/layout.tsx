import Navbar from "./navbar";
import { useStore } from "@/lib/store";
import { useLocation } from "wouter";
import { Spinner } from "@/components/ui/spinner";

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const currentUser = useStore((state) => state.currentUser);
  const isLoading = useStore((state) => state.isLoading);
  const isAuthenticated = currentUser !== null;

  const [location] = useLocation();

  // Hide navbar only on auth page
  const showNavbar = location !== "/auth";

  // Home page controls its own spacing
  const isHomePage = location === "/";

  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      {showNavbar && <Navbar isAuthenticated={isAuthenticated} />}

      <main className={showNavbar && !isHomePage ? "pt-24" : ""}>
        {children}
      </main>
    </div>
  );
}
