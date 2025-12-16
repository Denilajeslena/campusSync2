import { Search, Bell, Users, Calendar, LayoutGrid, LogOut, User as UserIcon, Settings, Sparkles, Trophy, BarChart2 } from 'lucide-react';
import { Link, useLocation } from 'wouter';
import { useStore } from '@/lib/store';
import { useState, useRef, useEffect } from 'react';

interface NavbarProps {
  isAuthenticated?: boolean;
}

export default function Navbar({ isAuthenticated = false }: NavbarProps) {
  const [location, setLocation] = useLocation();
  const logout = useStore((state) => state.logout);
  const currentUser = useStore((state) => state.currentUser);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Handle scroll effect
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navItems = isAuthenticated 
    ? [
        { name: 'Dashboard', path: '/dashboard', icon: LayoutGrid },
        { name: 'Activity', path: '/activities', icon: BarChart2 },
        { name: 'Events', path: '/events', icon: Calendar },
        { name: 'Clubs', path: '/clubs', icon: Users },
      ]
    : [
        { name: 'Events', path: '/events', icon: Calendar },
        { name: 'Clubs', path: '/clubs', icon: Users },
      ];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    setIsDropdownOpen(false);
    setLocation('/');
  };

  const getInitials = () => {
    if (!currentUser) return 'U';
    return currentUser.name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <nav className="fixed top-4 left-1/2 -translate-x-1/2 z-50">
      <div className="glass-nav rounded-full px-6 h-16 flex items-center gap-8 shadow-2xl border border-white/20">
        {/* Logo */}
        <Link href="/">
          <div className="flex items-center gap-2 cursor-pointer hover:opacity-80 transition-opacity">
            <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center shadow-lg">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
          </div>
        </Link>

        {/* Nav Items - Centered with equal spacing */}
        {isAuthenticated && (
          <div className="flex items-center gap-6">
            {navItems.map((item) => {
              const isActive = location === item.path;
              const Icon = item.icon;
              return (
                <Link key={item.path} href={item.path}>
                  <button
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
                </Link>
              );
            })}
          </div>
        )}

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
              <button className="relative p-3 rounded-full hover:bg-white/10 transition-all duration-300">
                <Bell className="h-5 w-5 text-gray-400 hover:text-white transition-colors" />
                <span className="absolute top-2 right-2 w-2 h-2 bg-primary rounded-full ring-2 ring-[#0a0a0f]" />
              </button>

              {/* Profile */}
              <div className="relative" ref={dropdownRef}>
                <button 
                  className="relative"
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                >
                  <div className="w-10 h-10 bg-gradient-to-br from-primary to-secondary rounded-full flex items-center justify-center hover:ring-2 hover:ring-primary/50 transition-all duration-300 cursor-pointer">
                    <span className="text-sm font-bold text-white">{getInitials()}</span>
                  </div>
                </button>

                {/* Dropdown Menu */}
                {isDropdownOpen && (
                  <div className="absolute right-0 mt-3 w-64 rounded-2xl border border-white/20 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200 shadow-2xl" style={{ background: 'rgba(20, 20, 30, 0.95)', backdropFilter: 'blur(20px)' }}>
                    {/* User Info */}
                    <div className="px-4 py-4 border-b border-white/20 bg-gradient-to-br from-primary/20 to-transparent">
                      <p className="text-sm font-bold text-white">{currentUser?.name}</p>
                      <p className="text-xs text-gray-300 mt-1">{currentUser?.email}</p>
                      <span className="inline-block mt-2 px-2.5 py-1 text-xs font-semibold bg-primary text-white rounded-lg shadow-sm">
                        {currentUser?.role === 'student' ? 'Student' : currentUser?.role === 'club_admin' ? 'Club Admin' : 'Admin'}
                      </span>
                    </div>

                    {/* Menu Items */}
                    <div className="py-2">
                      <button
                        onClick={() => {
                          setIsDropdownOpen(false);
                          setLocation('/profile');
                        }}
                        className="w-full px-4 py-2.5 text-left text-sm font-medium text-white hover:bg-white/10 flex items-center gap-3 transition-all duration-200 group"
                      >
                        <UserIcon className="h-4 w-4 group-hover:scale-110 transition-transform" />
                        My Profile
                      </button>
                      <button
                        onClick={() => {
                          setIsDropdownOpen(false);
                          setLocation('/settings');
                        }}
                        className="w-full px-4 py-2.5 text-left text-sm font-medium text-white hover:bg-white/10 flex items-center gap-3 transition-all duration-200 group"
                      >
                        <Settings className="h-4 w-4 group-hover:scale-110 transition-transform" />
                        Settings
                      </button>
                    </div>

                    {/* Logout */}
                    <div className="border-t border-white/20">
                      <button
                        onClick={handleLogout}
                        className="w-full px-4 py-2.5 text-left text-sm font-medium text-red-400 hover:text-red-300 hover:bg-red-500/10 flex items-center gap-3 transition-all duration-200 group"
                      >
                        <LogOut className="h-4 w-4 group-hover:scale-110 transition-transform" />
                        Logout
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              {/* Public Nav Items */}
              <div className="flex items-center gap-6">
                {navItems.map((item) => {
                  const isActive = location === item.path;
                  const Icon = item.icon;
                  return (
                    <Link key={item.path} href={item.path}>
                      <button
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
                    </Link>
                  );
                })}
              </div>

              {/* Auth Buttons */}
              <div className="flex items-center gap-3 pl-4 border-l border-white/20">
                <Link href="/auth">
                  <button className="px-5 py-2.5 text-sm font-medium text-gray-300 hover:text-white hover:bg-white/5 rounded-full transition-all duration-300">
                    Sign In
                  </button>
                </Link>
                
                <Link href="/auth">
                  <button className="px-6 py-2.5 text-sm font-medium text-white rounded-full transition-all duration-300 bg-primary hover:bg-primary/90 shadow-lg">
                    Sign Up
                  </button>
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}