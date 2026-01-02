import { Search, Bell, Users, Calendar, LayoutGrid, LogOut, User as UserIcon, Settings, Sparkles, BarChart2 } from 'lucide-react';
import { useLocation } from 'wouter';
import { useStore } from '@/lib/store';
import { useState, useRef, useEffect } from 'react';
import NotificationPopup from '@/components/ui/notification-popup';

interface NavbarProps {
  isAuthenticated?: boolean;
}

export default function Navbar({ isAuthenticated = false }: NavbarProps) {
  const [location, setLocation] = useLocation();
  const logout = useStore((state) => state.logout);
  const currentUser = useStore((state) => state.currentUser);
  const setLoading = useStore((state) => state.setLoading);
  const setSettingsOpen = useStore((state) => state.setSettingsOpen);
  
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [, setScrolled] = useState(false);
  
  const dropdownRef = useRef<HTMLDivElement>(null);
  const notificationRef = useRef<HTMLButtonElement>(null);

  const handleNavigation = async (path: string) => {
    if (location === path) return;
    setLoading(true);
    await new Promise(resolve => setTimeout(resolve, 800));
    setLocation(path);
    setIsDropdownOpen(false);
  };

  const handleLogout = async () => {
    setLoading(true);
    await new Promise(resolve => setTimeout(resolve, 800));
    logout();
    setIsDropdownOpen(false);
    setLocation('/');
  };

  const getInitials = () => {
    if (!currentUser) return 'U';
    return currentUser.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
      if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
        setIsNotificationOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Standard items always available (Events, Clubs)
  const commonItems = [
    { name: 'Events', path: '/events', icon: Calendar },
    { name: 'Clubs', path: '/clubs', icon: Users },
  ];

  // Auth items include Dashboard + Activity + Common items
  const authItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutGrid },
    { name: 'Activity', path: '/activities', icon: BarChart2 },
    ...commonItems,
  ];

  // Select which items to show
  const navItems = isAuthenticated ? authItems : commonItems;

  return (
    <nav className="fixed top-4 left-1/2 -translate-x-1/2 z-50">
      <div className="glass-nav rounded-full px-6 h-16 flex items-center gap-8 shadow-2xl border border-white/20">
        
        {/* Logo */}
        <div onClick={() => handleNavigation('/')} className="cursor-pointer">
          <div className="flex items-center gap-2 hover:opacity-80 transition-opacity">
            <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center shadow-lg">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
          </div>
        </div>

        {/* Nav Items (Visible for BOTH Auth and Public now) */}
        <div className="flex items-center gap-6">
          {navItems.map((item) => {
            const isActive = location === item.path;
            const Icon = item.icon;
            return (
              <button
                key={item.path}
                onClick={() => handleNavigation(item.path)}
                className={`group relative px-4 py-2 rounded-xl transition-all duration-300 flex flex-col items-center gap-1 min-w-[80px] ${
                  isActive
                    ? 'bg-white/10'
                    : 'hover:bg-white/5'
                }`}
              >
                <Icon className={`h-6 w-6 ${
                  isActive ? 'text-white' : 'text-gray-400 group-hover:text-white'
                } transition-colors`} />
                <span className={`text-xs font-medium ${
                  isActive ? 'text-white' : 'text-gray-400 group-hover:text-white'
                } transition-colors`}>
                  {item.name}
                </span>
              </button>
            );
          })}
        </div>

        {/* Right Side Items */}
        <div className="flex items-center gap-4">
          {isAuthenticated ? (
            <>
              {/* Search */}
              <div className="relative hidden lg:block">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search events..."
                  className="pl-9 pr-4 py-2.5 w-64 text-sm bg-white/5 border border-white/10 rounded-full focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition-all placeholder:text-gray-500 text-white backdrop-blur-xl"
                />
              </div>

              {/* Bell Icon */}
              <div className="relative">
                <button
                  ref={notificationRef}
                  className="relative p-3 rounded-full hover:bg-white/10 transition-all duration-300"
                  onClick={() => setIsNotificationOpen(!isNotificationOpen)}
                >
                  <Bell className="h-5 w-5 text-gray-400 hover:text-white transition-colors" />
                  <span className="absolute top-2 right-2 w-2 h-2 bg-primary rounded-full ring-2 ring-[#0a0a0f]" />
                </button>
                <NotificationPopup
                  isOpen={isNotificationOpen}
                  onClose={() => setIsNotificationOpen(false)}
                  triggerRef={notificationRef}
                />
              </div>

              {/* Profile */}
              <div className="relative" ref={dropdownRef}>
                <button 
                  className="relative group"
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                >
                  <div className="w-10 h-10 bg-gradient-to-br from-[#6366f1] to-[#a855f7] rounded-full flex items-center justify-center ring-2 ring-white/10 group-hover:ring-white/30 transition-all duration-300">
                    <span className="text-sm font-bold text-white">{getInitials()}</span>
                  </div>
                </button>

                {/* Dropdown Menu */}
                {isDropdownOpen && (
                  <div className="absolute right-0 mt-4 w-72 rounded-[24px] bg-[#1a1a1f] border border-white/10 shadow-2xl overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200 origin-top-right z-50">
                    <div className="p-6 bg-[#0f0f12]">
                       <h3 className="text-lg font-bold text-white">{currentUser?.name}</h3>
                       <p className="text-sm text-gray-400 mt-1">{currentUser?.email}</p>
                       <div className="mt-3 inline-flex items-center px-3 py-1 rounded-full bg-[#6366f1] text-white text-xs font-bold">
                          {currentUser?.role === 'student' ? 'Student' : 'Admin'}
                       </div>
                    </div>

                    <div className="p-2 bg-[#1a1a1f]">
                      <button 
                        onClick={() => handleNavigation('/profile')}
                        className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-gray-300 hover:text-white hover:bg-white/5 transition-colors group"
                      >
                        <UserIcon className="h-4 w-4 text-gray-500 group-hover:text-white transition-colors" />
                        <span className="font-medium">My Profile</span>
                      </button>
                      <button 
                        onClick={() => {
                          setIsDropdownOpen(false);
                          setSettingsOpen(true);
                        }}
                        className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-gray-300 hover:text-white hover:bg-white/5 transition-colors group"
                      >
                        <Settings className="h-4 w-4 text-gray-500 group-hover:text-white transition-colors" />
                        <span className="font-medium">Settings</span>
                      </button>
                    </div>

                    <div className="border-t border-white/20 p-2 bg-[#1a1a1f]">
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-colors group"
                      >
                        <LogOut className="h-4 w-4 group-hover:scale-110 transition-transform" />
                        <span className="font-medium">Logout</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              {/* Auth Buttons */}
              <div className="flex items-center gap-3 pl-4 border-l border-white/20">
                <button 
                  onClick={() => handleNavigation('/auth')}
                  className="px-5 py-2.5 text-sm font-medium text-gray-300 hover:text-white hover:bg-white/5 rounded-full transition-all duration-300"
                >
                  Sign In
                </button>
                
                <button 
                  onClick={() => handleNavigation('/auth')}
                  className="px-6 py-2.5 text-sm font-medium text-white rounded-full transition-all duration-300 bg-primary hover:bg-primary/90 shadow-lg"
                >
                  Sign Up
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}