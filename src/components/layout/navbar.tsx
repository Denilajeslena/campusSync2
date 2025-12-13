import { Search, Bell } from 'lucide-react';
import { Link, useLocation } from 'wouter';

export default function Navbar() {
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
              <div className="w-8 h-8 bg-[#5B6FED] rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg">C</span>
              </div>
              <span className="font-bold text-lg text-gray-900">CampusSync</span>
            </div>
          </Link>

          {/* Nav Items */}
          <div className="hidden md:flex items-center gap-1">
            {navItems.map((item) => {
              const isActive = location === item.path;
              return (
                <Link key={item.path} href={item.path}>
                  <button
                    className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                      isActive
                        ? 'text-gray-900'
                        : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      {item.name === 'Dashboard' && (
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="opacity-70">
                          <rect x="2" y="2" width="5" height="5" rx="1" fill="currentColor"/>
                          <rect x="9" y="2" width="5" height="5" rx="1" fill="currentColor"/>
                          <rect x="2" y="9" width="5" height="5" rx="1" fill="currentColor"/>
                          <rect x="9" y="9" width="5" height="5" rx="1" fill="currentColor"/>
                        </svg>
                      )}
                      {item.name === 'Events' && (
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="opacity-70">
                          <rect x="2" y="3" width="12" height="11" rx="1.5" stroke="currentColor" strokeWidth="1.5" fill="none"/>
                          <line x1="2" y1="6" x2="14" y2="6" stroke="currentColor" strokeWidth="1.5"/>
                          <line x1="5" y1="1" x2="5" y2="4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                          <line x1="11" y1="1" x2="11" y2="4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                        </svg>
                      )}
                      {item.name === 'Clubs' && (
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="opacity-70">
                          <circle cx="8" cy="5" r="2.5" stroke="currentColor" strokeWidth="1.5" fill="none"/>
                          <circle cx="4" cy="10" r="2" stroke="currentColor" strokeWidth="1.5" fill="none"/>
                          <circle cx="12" cy="10" r="2" stroke="currentColor" strokeWidth="1.5" fill="none"/>
                          <path d="M8 7.5V10M6 10L5 10M10 10L11 10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                        </svg>
                      )}
                      <span>{item.name}</span>
                    </div>
                  </button>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Right: Search, Bell, Profile */}
        <div className="flex items-center gap-4">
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
        </div>
      </div>
    </nav>
  );
}