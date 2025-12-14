import Navbar from './navbar';
import { useStore } from '@/lib/store';

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const currentUser = useStore((state) => state.currentUser);
  const isAuthenticated = currentUser !== null;

  return (
    <div className="min-h-screen">
      <Navbar isAuthenticated={isAuthenticated} />
      <main className="pt-16">
        {children}
      </main>
    </div>
  );
}