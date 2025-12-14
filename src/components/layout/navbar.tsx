import { Search, Bell, Users, Calendar, LayoutGrid } from 'lucide-react';
import { Link, useLocation } from 'wouter';

interface NavbarProps {
  isAuthenticated?: boolean;
}

export default function Navbar({ isAuthenticated = false }: NavbarProps) {
  const [location] = useLocation();

  const navItems = [
    { name: 'Dashboard', path: '/dashboard' },
    { name: 'Events', path: '/events' },
    { name: 'Clubs', path: '/clubs' },
  ];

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

              {/* Profile */}
              <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center cursor-pointer hover:bg-gray-300 transition-colors">
                <span className="text-sm font-semibold text-gray-700">AL</span>
              </div>
            </>
          ) : (
            <>
              {/* Sign In / Sign Up Buttons */}
              <Link href="/auth?mode=signin">
                <button className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-50 rounded-lg transition-colors">
                  Sign In
                </button>
              </Link>
              <Link href="/auth?mode=signup">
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