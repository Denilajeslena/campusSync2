import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { BarChart3, Calendar, Users, Settings, Bell, User } from "lucide-react";

interface ClubAdminLayoutProps {
  children: ReactNode;
}

export default function ClubAdminLayout({ children }: ClubAdminLayoutProps) {
  const [location] = useLocation();

  const navItems = [
    { path: "/club-admin/dashboard", label: "Dashboard", icon: BarChart3 },
    { path: "/club-admin/events", label: "Events", icon: Calendar },
    { path: "/club-admin/members", label: "Members", icon: Users },
    { path: "/club-admin/settings", label: "Club Settings", icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Top Navigation */}
      <nav className="border-b border-border bg-card/50 backdrop-blur-xl sticky top-0 z-50">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                  <span className="text-primary-foreground font-bold text-sm">TI</span>
                </div>
                <div>
                  <h1 className="font-semibold text-foreground">Tech Innovators</h1>
                  <p className="text-xs text-muted-foreground">Club Admin</p>
                </div>
              </div>
              
              <div className="hidden md:flex items-center gap-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = location === item.path;
                  return (
                    <Link key={item.path} href={item.path}>
                      <a className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                        isActive 
                          ? "bg-primary text-primary-foreground" 
                          : "text-muted-foreground hover:text-foreground hover:bg-accent"
                      }`}>
                        <Icon className="w-4 h-4" />
                        {item.label}
                      </a>
                    </Link>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center gap-4">
              <Bell className="w-5 h-5 text-muted-foreground hover:text-foreground cursor-pointer" />
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-accent rounded-full flex items-center justify-center">
                  <User className="w-4 h-4 text-accent-foreground" />
                </div>
                <span className="text-sm font-medium text-foreground">Sarah Chen</span>
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6">
        {children}
      </main>
    </div>
  );
}