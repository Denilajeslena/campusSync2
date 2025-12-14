import Navbar from './navbar';
import { useStore } from '@/lib/store';
import { useLocation } from 'wouter';

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const currentUser = useStore((state) => state.currentUser);
  const isAuthenticated = currentUser !== null;
  const [location] = useLocation();
  
  // Hide navbar on auth page
  const showNavbar = location !== '/auth';
  
  // No top padding for home page (hero handles it), add padding for other pages
  const isHomePage = location === '/';

  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      {showNavbar && <Navbar isAuthenticated={isAuthenticated} />}
      <main className={showNavbar && !isHomePage ? "pt-24" : ""}>
        {children}
      </main>
    </div>
  );
}