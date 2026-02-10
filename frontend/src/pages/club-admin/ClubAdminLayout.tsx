import { ReactNode, useState, useRef, useEffect } from "react";
import {
  Search,
  Bell,
  Users,
  Calendar,
  LayoutGrid,
  UserCheck,
  Sparkles,
  BarChart2,
} from "lucide-react";
import { useLocation, useRoute } from "wouter";
import { useAuthStore } from "@/lib/authStore";
import NotificationPopup from "@/components/ui/notification-popup";

interface ClubAdminLayoutProps {
  children: ReactNode;
}

export default function ClubAdminLayout({ children }: ClubAdminLayoutProps) {
  const [location, setLocation] = useLocation();

  /* ✅ UPDATED: USE WILDCARD TO MATCH SUBPATHS */
  const [match, params] = useRoute("/club/:clubSlug/admin/:page*");
  let clubSlug = params?.clubSlug;
  
  // Fallback: extract clubSlug from location if route doesn't match
  if (!clubSlug && location.startsWith('/club/')) {
    const pathParts = location.split('/');
    clubSlug = pathParts[2]; // /club/nature/admin/dashboard -> nature
  }

  const logout = useAuthStore((state) => state.logout);
  const user = useAuthStore((state) => state.user);
  const setLoading = () => {}; // Remove loading state for now

  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);
  const notificationRef = useRef<HTMLButtonElement>(null);

  /* ✅ NAVIGATION THAT PRESERVES CLUB */
  const handleNavigation = (path: string) => {
    if (!clubSlug) return;

    // Construct the full path correctly
    const fullPath = path ? `/club/${clubSlug}/admin${path}` : `/club/${clubSlug}/admin/dashboard`;

    setLocation(fullPath);
    setIsDropdownOpen(false);
  };

  const handleLogout = async () => {
    await new Promise((r) => setTimeout(r, 300));
    logout();
    setLocation("/auth");
  };

  const getInitials = () => {
    if (!user) return "CA";
    return user.name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
      if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
        setIsNotificationOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  /* ✅ ALL PATHS ARE RELATIVE (slug is auto-added) */
  const navItems = [
    { name: "Dashboard", path: "", icon: LayoutGrid },
    { name: "Events", path: "/events", icon: Calendar },
    { name: "Registrations", path: "/registrations", icon: UserCheck },
    { name: "Members", path: "/members", icon: Users },
    { name: "Analytics", path: "/analytics", icon: BarChart2 },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Top Navbar */}
      <nav className="fixed top-4 left-1/2 -translate-x-1/2 z-50 shadow-2xl rounded-full">
        <div className="glass-nav rounded-full px-6 h-16 flex items-center gap-8 border border-white/20 bg-background/80 backdrop-blur-md">

          {/* Logo */}
          <div
            onClick={() => handleNavigation("")}
            className="cursor-pointer"
          >
            <div className="flex items-center gap-2 hover:opacity-80 transition-opacity">
              <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center shadow-lg">
                <Sparkles className="h-5 w-5 text-primary-foreground" />
              </div>
            </div>
          </div>

          {/* Nav Items */}
          <div className="flex items-center gap-2 md:gap-6">
            {navItems.map((item) => {
              // Construct path for active check. 
              // Note: location path includes slug, item path is relative.
              // Logic: if item.path is empty, we check if location ends with slug (ignoring trailing slash)
              // else we check if location includes the slug+path
              const fullPath = item.path ? `/club/${clubSlug}/admin${item.path}` : `/club/${clubSlug}/admin/dashboard`;

              // Exact match for dashboard, startsWith for others to handle sub-sub-routes?
              // Actually wouter location is exact. 
              // Let's use simple exact match for now or startsWith for sub-sections.

              // Handle dashboard route specifically
              const isDashboard = item.path === "" && (location === fullPath || location === `/club/${clubSlug}/admin`);
              const isOtherActive = item.path !== "" && location.startsWith(fullPath);
              const isActive = isDashboard || isOtherActive;
              const Icon = item.icon;

              return (
                <button
                  key={item.name}
                  onClick={() => handleNavigation(item.path)}
                  className={`group relative px-4 py-2 rounded-xl transition-all duration-300 flex flex-col items-center gap-1 min-w-[70px] md:min-w-[80px] ${isActive ? "bg-primary/20" : "hover:bg-muted"
                    }`}
                >
                  <Icon
                    className={`h-5 w-5 md:h-6 md:w-6 ${isActive
                        ? "text-primary"
                        : "text-muted-foreground group-hover:text-foreground"
                      } transition-colors`}
                  />
                  <span
                    className={`text-[10px] md:text-xs font-medium ${isActive
                        ? "text-primary"
                        : "text-muted-foreground group-hover:text-foreground"
                      } transition-colors hidden sm:block`}
                  >
                    {item.name}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Right Side */}
          <div className="flex items-center gap-4">
            <div className="relative hidden lg:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                placeholder="Search..."
                className="pl-9 pr-4 py-2.5 w-64 text-sm bg-muted/50 border border-border rounded-full focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
              />
            </div>

            <div className="relative">
              <button
                ref={notificationRef}
                onClick={() => setIsNotificationOpen(!isNotificationOpen)}
                className="p-3 rounded-full hover:bg-muted transition-colors"
              >
                <Bell className="h-5 w-5 text-muted-foreground" />
              </button>
              <NotificationPopup
                isOpen={isNotificationOpen}
                onClose={() => setIsNotificationOpen(false)}
                triggerRef={notificationRef}
              />
            </div>

            <div className="relative" ref={dropdownRef}>
              <button onClick={() => setIsDropdownOpen(!isDropdownOpen)}>
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center shadow-inner hover:scale-105 transition-transform">
                  <span className="text-sm font-bold text-white">
                    {getInitials()}
                  </span>
                </div>
              </button>

              {isDropdownOpen && (
                <div className="absolute right-0 mt-4 w-60 bg-popover border border-border rounded-xl shadow-xl z-[100] overflow-hidden">
                  <div className="px-4 py-3 border-b border-border bg-muted/30">
                    <p className="text-sm font-medium">{user?.name}</p>
                    <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
                  </div>
                  <button
                    onClick={() => handleNavigation("/profile")}
                    className="w-full px-4 py-3 text-left text-sm hover:bg-muted transition-colors"
                  >
                    Profile
                  </button>
                  <button
                    onClick={() => handleNavigation("/settings")}
                    className="w-full px-4 py-3 text-left text-sm hover:bg-muted transition-colors"
                  >
                    Settings
                  </button>
                  <button
                    onClick={handleLogout}
                    className="w-full px-4 py-3 text-left text-sm text-red-500 hover:bg-red-500/10 transition-colors"
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* MAIN CONTENT */}
      <main className="pt-28 px-4 lg:px-8 pb-12 max-w-[1600px] mx-auto">
        {children}
      </main>
    </div>
  );
}
