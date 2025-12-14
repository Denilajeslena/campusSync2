import { Search, Bell, Users, Calendar, LayoutGrid, LogOut, User as UserIcon, Settings } from 'lucide-react';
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
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Different nav items based on authentication
  const navItems = isAuthenticated 
    ? [
        { name: 'Dashboard', path: '/dashboard' },
        { name: 'Events', path: '/events' },
        { name: 'Clubs', path: '/clubs' },
      ]
    : [
        { name: 'Events', path: '/events' },
        { name: 'Clubs', path: '/clubs' },
      ];

  // Close dropdown when clicking outside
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

  // Get user initials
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
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white border-b border-gray-200">
      <div className="max-w-[1920px] mx-auto px-6 h-16 flex items-center justify-between">
        {/* Left: Logo and Nav Items */}
        <div className="flex items-center gap-8">
          {/* Logo */}
          <Link href="/">
            <div className="flex items-center gap-2 cursor-pointer">
              <div className="w-10 h-10 bg-[#5B6FED] rounded-xl flex items-center justify-center">
                <span className="text-white font-bold text-xl">C</span>
              </div>
              <span className="font-bold text-xl text-gray-900">CampusSync</span>
            </div>
          </Link>

          {/* Nav Items */}
          <div className="hidden md:flex items-center gap-3">
            {navItems.map((item) => {
              const isActive = location === item.path;
              return (
                <Link key={item.path} href={item.path}>
                  <button
                    className={`px-4 py-2 rounded-lg text-[15px] font-medium transition-all ${
                      isActive
                        ? 'bg-[#FF6B4A] text-white shadow-sm'
                        : 'text-gray-700 hover:text-gray-900 hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      {item.name === 'Dashboard' && <LayoutGrid className={`h-[18px] w-[18px] ${isActive ? 'opacity-100' : 'opacity-70'}`} />}
                      {item.name === 'Events' && <Calendar className={`h-[18px] w-[18px] ${isActive ? 'opacity-100' : 'opacity-70'}`} />}
                      {item.name === 'Clubs' && <Users className={`h-[18px] w-[18px] ${isActive ? 'opacity-100' : 'opacity-70'}`} />}
                      <span>{item.name}</span>
                    </div>
                  </button>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Right: Search, Bell, Profile OR Sign In/Sign Up */}
        <div className="flex items-center gap-4">
          {isAuthenticated ? (
            <>
              {/* Search */}
              <div className="relative hidden lg:block">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search events..."
                  className="pl-10 pr-4 py-2 w-80 text-sm bg-gray-50 border-0 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#5B6FED] focus:bg-white transition-all"
                />
              </div>

              {/* Bell Icon */}
              <button className="p-2 hover:bg-gray-50 rounded-lg transition-colors">
                <Bell className="h-5 w-5 text-gray-600" />
              </button>

              {/* Profile Dropdown */}
              <div className="relative" ref={dropdownRef}>
                <div 
                  className="w-8 h-8 bg-gradient-to-br from-[#5B6FED] to-[#FF6B4A] rounded-full flex items-center justify-center cursor-pointer hover:shadow-lg transition-all"
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                >
                  <span className="text-sm font-semibold text-white">{getInitials()}</span>
                </div>

                {/* Dropdown Menu */}
                {isDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-lg border border-gray-200 py-2 animate-in fade-in slide-in-from-top-2 duration-200">
                    {/* User Info */}
                    <div className="px-4 py-3 border-b border-gray-100">
                      <p className="text-sm font-semibold text-gray-900">{currentUser?.name}</p>
                      <p className="text-xs text-gray-500">{currentUser?.email}</p>
                      <span className="inline-block mt-1 px-2 py-0.5 text-xs font-medium bg-[#5B6FED]/10 text-[#5B6FED] rounded">
                        {currentUser?.role === 'student' ? 'Student' : currentUser?.role === 'club_admin' ? 'Club Admin' : 'Admin'}
                      </span>
                    </div>

                    {/* Menu Items */}
                    <div className="py-1">
                      <button
                        onClick={() => {
                          setIsDropdownOpen(false);
                          setLocation('/profile');
                        }}
                        className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-3 transition-colors"
                      >
                        <UserIcon className="h-4 w-4" />
                        My Profile
                      </button>
                      <button
                        onClick={() => {
                          setIsDropdownOpen(false);
                          setLocation('/settings');
                        }}
                        className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-3 transition-colors"
                      >
                        <Settings className="h-4 w-4" />
                        Settings
                      </button>
                    </div>

                    {/* Logout */}
                    <div className="border-t border-gray-100 mt-1 pt-1">
                      <button
                        onClick={handleLogout}
                        className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-3 transition-colors"
                      >
                        <LogOut className="h-4 w-4" />
                        Logout
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              {/* Sign In Button */}
              <Link href="/signin">
                <button className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-50 rounded-lg transition-colors">
                  Log In
                </button>
              </Link>
              {/* Sign Up Button */}
              <Link href="/signup">
                <button className="px-5 py-2 text-sm font-medium text-white bg-[#5B6FED] hover:bg-[#4A5FDC] rounded-lg transition-colors shadow-sm">
                  Sign Up
                </button>
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}