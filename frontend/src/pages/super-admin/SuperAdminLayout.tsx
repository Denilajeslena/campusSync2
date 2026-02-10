import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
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
  Crown
} from "lucide-react";

interface SuperAdminLayoutProps {
  children: ReactNode;
}

export default function SuperAdminLayout({ children }: SuperAdminLayoutProps) {
  const [location] = useLocation();
  const logout = useAuthStore((state) => state.logout);
  const user = useAuthStore((state) => state.user);

  const navigation = [
    {
      name: "Dashboard",
      href: "/super-admin/dashboard",
      icon: LayoutDashboard,
      current: location === "/super-admin/dashboard"
    },
    {
      name: "Club Admins",
      href: "/super-admin/club-admins",
      icon: UserCheck,
      current: location === "/super-admin/club-admins"
    },
    {
      name: "Students",
      href: "/super-admin/students",
      icon: Users,
      current: location === "/super-admin/students"
    },
    {
      name: "Events",
      href: "/super-admin/events",
      icon: Calendar,
      current: location === "/super-admin/events"
    },
    {
      name: "Clubs",
      href: "/super-admin/clubs",
      icon: Building2,
      current: location === "/super-admin/clubs"
    },
    {
      name: "Approvals",
      href: "/super-admin/approvals",
      icon: Shield,
      current: location === "/super-admin/approvals"
    },
    {
      name: "Analytics",
      href: "/super-admin/analytics",
      icon: BarChart3,
      current: location === "/super-admin/analytics"
    },
    {
      name: "System",
      href: "/super-admin/system",
      icon: Settings,
      current: location === "/super-admin/system"
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <div className="fixed inset-y-0 left-0 z-50 w-64 bg-card border-r border-border">
        <div className="flex h-full flex-col">
          <div className="flex h-16 items-center gap-2 px-6 border-b border-border">
            <Crown className="h-8 w-8 text-yellow-500" />
            <div>
              <h1 className="text-lg font-bold">Super Admin</h1>
              <p className="text-xs text-muted-foreground">Campus Control</p>
            </div>
          </div>

          <nav className="flex-1 space-y-1 p-4">
            {navigation.map((item) => {
              const Icon = item.icon;
              return (
                <Link key={item.name} href={item.href}>
                  <Button
                    variant={item.current ? "default" : "ghost"}
                    className="w-full justify-start gap-3"
                  >
                    <Icon className="h-4 w-4" />
                    {item.name}
                  </Button>
                </Link>
              );
            })}
          </nav>

          <div className="border-t border-border p-4">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-8 h-8 bg-yellow-500/10 rounded-full flex items-center justify-center">
                <Crown className="h-4 w-4 text-yellow-500" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{user?.name || "Super Admin"}</p>
                <Badge variant="secondary" className="text-xs bg-yellow-500/10 text-yellow-600">
                  Super Admin
                </Badge>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="w-full gap-2"
              onClick={logout}
            >
              <LogOut className="h-4 w-4" />
              Logout
            </Button>
          </div>
        </div>
      </div>

      <div className="pl-64">
        <div className="sticky top-0 z-40 flex h-16 items-center gap-4 border-b border-border bg-background/95 backdrop-blur px-6">
          <div className="flex-1" />
          <Button variant="ghost" size="sm" className="gap-2">
            <Bell className="h-4 w-4" />
            <Badge variant="destructive" className="h-2 w-2 p-0" />
          </Button>
        </div>

        <main className="flex-1">
          {children}
        </main>
      </div>
    </div>
  );
}