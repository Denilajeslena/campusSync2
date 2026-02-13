import { Outlet, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/lib/authStore";
import {
  LayoutDashboard,
  Users,
  UserCheck,
  Calendar,
  Building2,
  Shield,
  Settings,
  BarChart3,
  Bell,
  LogOut,
  Crown,
  AlertCircle
} from "lucide-react";
import { useLocation } from "react-router-dom";

export default function SuperAdminLayout() {
  const location = useLocation();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  const navigation = [
    {
      name: "Dashboard",
      href: "/super-admin/dashboard",
      icon: LayoutDashboard,
      current: location.pathname === "/super-admin/dashboard" || location.pathname === "/super-admin"
    },
    {
      name: "Club Admins",
      href: "/super-admin/club-admins",
      icon: UserCheck,
      current: location.pathname === "/super-admin/club-admins"
    },
    {
      name: "Students",
      href: "/super-admin/students",
      icon: Users,
      current: location.pathname === "/super-admin/students"
    },
    {
      name: "Events",
      href: "/super-admin/events",
      icon: Calendar,
      current: location.pathname === "/super-admin/events"
    },
    {
      name: "Clubs",
      href: "/super-admin/clubs",
      icon: Building2,
      current: location.pathname === "/super-admin/clubs"
    },
    {
      name: "Approvals",
      href: "/super-admin/approvals",
      icon: Shield,
      current: location.pathname === "/super-admin/approvals"
    },
    {
      name: "Analytics",
      href: "/super-admin/analytics",
      icon: BarChart3,
      current: location.pathname === "/super-admin/analytics"
    },
    {
      name: "System",
      href: "/super-admin/system",
      icon: Settings,
      current: location.pathname === "/super-admin/system"
    }
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Top Navbar - Clean Professional Style */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-card border-b border-border/50">
        <div className="h-16 px-8 flex items-center justify-between">
          {/* Left: Logo & Brand */}
          <div className="flex items-center gap-3 min-w-fit">
            <Crown className="h-6 w-6 text-yellow-500" />
            <h1 className="text-lg font-semibold text-foreground">Super Admin</h1>
          </div>

          {/* Center: Navigation Items */}
          <div className="flex-1 flex items-center justify-center gap-1 mx-8">
            {navigation.map((item) => {
              const Icon = item.icon;
              return (
                <Link key={item.name} to={item.href}>
                  <button
                    className={`px-3 py-2 rounded-md text-sm font-medium transition-all flex items-center gap-2 ${
                      item.current
                        ? "bg-primary/20 text-primary"
                        : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.name}</span>
                  </button>
                </Link>
              );
            })}
          </div>

          {/* Right: User & Actions */}
          <div className="flex items-center gap-4 min-w-fit">
            <Button variant="ghost" size="sm" className="gap-2 text-sm">
              <Shield className="h-4 w-4" />
              Security Center
            </Button>
            
            <Button variant="ghost" size="sm" className="gap-2 text-sm">
              <AlertCircle className="h-4 w-4" />
              System Alerts
            </Button>

            <button className="p-2 rounded-full hover:bg-muted transition-colors">
              <Bell className="h-5 w-5 text-muted-foreground hover:text-foreground" />
            </button>

            <div className="w-8 h-8 rounded-full bg-yellow-500/20 flex items-center justify-center border border-yellow-500/30">
              <Crown className="h-4 w-4 text-yellow-500" />
            </div>
          </div>
        </div>
      </nav>

      {/* Page Content */}
      <main className="flex-1 pt-20 px-8 pb-8">
        <div className="max-w-7xl mx-auto w-full">
          <Outlet />
        </div>
      </main>
    </div>
  );
}