import Navbar from './navbar';
import { useStore } from '@/lib/store';
import { useLocation } from 'wouter';
import { Spinner } from '@/components/ui/spinner';
import { useEffect } from 'react';

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const currentUser = useStore((state) => state.currentUser);
  const isAuthenticated = currentUser !== null;
  const [location] = useLocation();
  const isLoading = useStore((state) => state.isLoading);
  const setLoading = useStore((state) => state.setLoading);
  
  useEffect(() => {
    setLoading(true);
    const timer = setTimeout(() => setLoading(false), 500); // Simulate loading time
    return () => clearTimeout(timer);
  }, [location, setLoading]);
  
  // Hide navbar on auth page
  const showNavbar = location !== '/auth';
  
  // No top padding for home page (hero handles it), add padding for other pages
  const isHomePage = location === '/';

  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      {showNavbar && <Navbar isAuthenticated={isAuthenticated} />}
      <main className={showNavbar && !isHomePage ? "pt-24" : ""}>
        {isLoading && !isHomePage && (
          <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center">
            <Spinner className="size-8" />
          </div>
        )}
        {children}
      </main>
    </div>
  );
}