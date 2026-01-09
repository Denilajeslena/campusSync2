import { ReactNode, useState } from "react";
import { Link, useLocation } from "wouter";
import { Menu, X, LogOut, Settings, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useStore } from "@/lib/store";

interface ClubAdminLayoutProps {
  children: ReactNode;
}

export default function ClubAdminLayout({ children }: ClubAdminLayoutProps) {
  const [location, setLocation] = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { logout } = useStore();

  const navItems = [
    { path: "/club-admin/dashboard", label: "Dashboard" },
    { path: "/club-admin/events", label: "Events" },
    { path: "/club-admin/members", label: "Members" },
    { path: "/club-admin/analytics", label: "Analytics" },
    { path: "/club-admin/settings", label: "Club Settings" },
  ];

  const handleLogout = () => {
    logout();
    setLocation("/auth");
  };

  const handleProfileClick = () => {
    setLocation("/club-admin/profile");
    setSidebarOpen(false);
  };

  return (
    <div className="min-h-screen w-full bg-background flex">
      {/* Mobile Menu Button */}
      <Button
        variant="ghost"
        size="sm"
        className="fixed top-4 left-4 z-50 lg:hidden text-foreground hover:bg-accent"
        onClick={() => setSidebarOpen(!sidebarOpen)}
      >
        {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </Button>

      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden" 
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed lg:static inset-y-0 left-0 z-50
        w-72 lg:w-80
        bg-card border-r border-border
        py-6 flex flex-col
        transform transition-transform duration-300 ease-in-out
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        {/* Club Header */}
        <div className="px-6 mb-8">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center text-xl font-bold text-primary-foreground">
              TI
            </div>
            <div>
              <h2 className="text-foreground text-lg font-semibold">
                Tech Innovators
              </h2>
              <p className="text-muted-foreground text-sm">
                Club Admin
              </p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="px-4 flex-1">
          {navItems.map((item) => {
            const isActive = location === item.path;
            return (
              <Link key={item.path} href={item.path}>
                <div 
                  className={`
                    block px-4 py-3 my-1 rounded-xl cursor-pointer
                    text-sm font-medium transition-all duration-200
                    ${isActive 
                      ? 'text-primary-foreground bg-primary shadow-lg' 
                      : 'text-muted-foreground hover:text-foreground hover:bg-accent'
                    }
                  `}
                  onClick={() => setSidebarOpen(false)}
                >
                  {item.label}
                </div>
              </Link>
            );
          })}
        </nav>

        {/* Profile Section */}
        <div className="px-4 mt-auto space-y-2">
          <Button 
            variant="ghost" 
            className="w-full justify-start gap-3 text-muted-foreground hover:text-foreground hover:bg-accent"
            onClick={handleProfileClick}
          >
            <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
              <User className="w-4 h-4 text-primary-foreground" />
            </div>
            <div className="text-left">
              <p className="text-sm font-medium">Sarah Chen</p>
              <p className="text-xs text-muted-foreground">Admin</p>
            </div>
          </Button>
          
          <div className="flex gap-2">
            <Button 
              variant="ghost" 
              size="sm"
              className="flex-1 gap-2 text-muted-foreground hover:text-foreground hover:bg-accent"
              onClick={handleProfileClick}
            >
              <Settings className="w-4 h-4" />
              Settings
            </Button>
            <Button 
              variant="ghost" 
              size="sm"
              className="flex-1 gap-2 text-destructive hover:text-destructive hover:bg-destructive/10"
              onClick={handleLogout}
            >
              <LogOut className="w-4 h-4" />
              Logout
            </Button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto lg:ml-0">
        <div className="p-4 lg:p-8 pt-16 lg:pt-8">
          {children}
        </div>
      </main>
    </div>
  );
}
