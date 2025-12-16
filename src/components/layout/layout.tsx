
import React from 'react';
import Navbar from './navbar';
import { useStore } from '@/lib/store';
import { useLocation } from 'wouter';

// Utility to get theme/fontSize from localStorage
function getSettings() {
  try {
    return {
      theme: JSON.parse(localStorage.getItem('settings_theme') || '"dark"'),
      fontSize: JSON.parse(localStorage.getItem('settings_fontSize') || '"medium"'),
    };
  } catch {
    return { theme: 'dark', fontSize: 'medium' };
  }
}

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

  // Determine if current page is dashboard or a dashboard subpage
  const isDashboard = location.startsWith('/dashboard') || location.startsWith('/activities') || location.startsWith('/profile');

  // Set theme and font color for all pages based on auth and settings
    // Theme logic: always dark for public pages, toggle for authenticated pages
    React.useEffect(() => {
      const root = document.documentElement;
      const theme = localStorage.getItem('settings_theme')?.replaceAll('"', '') || 'dark';
      const isAuthenticated = !!currentUser;
      const isPublic = location === '/' || location === '/auth';
      if (isPublic || !isAuthenticated) {
        root.classList.add('dark');
        root.classList.remove('light');
      } else {
        if (theme === 'light') {
          root.classList.add('light');
          root.classList.remove('dark');
        } else {
          root.classList.add('dark');
          root.classList.remove('light');
        }
      }
      root.style.fontSize = '16px';
      return () => {
        root.style.fontSize = '';
      };
    }, [currentUser, location]);

  return (
    <div className="min-h-screen overflow-x-hidden">
      {showNavbar && <Navbar isAuthenticated={isAuthenticated} />}
      <main className={showNavbar && !isHomePage ? "pt-24" : ""}>
        {children}
      </main>
    </div>
  );
}