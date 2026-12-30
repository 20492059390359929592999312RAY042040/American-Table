import React, { useState, useRef, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, X, ChevronDown, BookOpen, User, PlusCircle, ShieldCheck, LogOut, WifiOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { logOut } from '../lib/firebase';
import { useToast } from '../context/ToastContext';

const NAV_ITEMS = [
  { to: '/recipes', label: 'Recipes' },
  { to: '/states', label: '50 States' },
  { to: '/meal-planner', label: 'Meal Plan' },
  { to: '/grocery-lists', label: 'Groceries' },
  { to: '/tools', label: 'Tools' },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const { user, profile, isAdmin, isOnline } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSignOut = async () => {
    try {
      await logOut();
      setMenuOpen(false);
      setMobileOpen(false);
      showToast('Signed out of your account.', 'info');
      navigate('/');
    } catch {
      showToast('Could not sign out. Please try again.', 'error');
    }
  };

  const displayName = profile?.displayName || user?.displayName || user?.email?.split('@')[0] || 'Account';

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F1] text-[#1E1B18]">
      {!isOnline && (
        <div className="bg-[#A94B1A] text-white text-xs py-2 px-4 text-center flex items-center justify-center gap-2 no-print">
          <WifiOff className="w-3.5 h-3.5" />
          <span>You are currently offline. Saved changes will fail until your connection returns.</span>
        </div>
      )}

      <header className="sticky top-0 z-40 bg-[#FAF7F1]/95 backdrop-blur-sm border-b border-[#DCD3C4] no-print">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <Link
            to="/"
            className="font-serif text-xl font-semibold tracking-tight text-[#0F4C54] whitespace-nowrap shrink-0"
          >
            American Table
          </Link>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#534D45]" aria-label="Main navigation">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `whitespace-nowrap shrink-0 py-1 border-b transition-colors ${
                    isActive
                      ? 'text-[#0F4C54] border-[#0F4C54]'
                      : 'border-transparent hover:text-[#1E1B18] hover:border-[#DCD3C4]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center gap-3 shrink-0">
            {user ? (
              <div className="relative" ref={menuRef}>
                <button
                  type="button"
                  onClick={() => setMenuOpen((o) => !o)}
                  className="hidden md:flex items-center gap-2 px-3.5 py-2 text-sm font-medium bg-[#0F4C54] text-white hover:bg-[#0A363C] transition-colors whitespace-nowrap shrink-0"
                  aria-expanded={menuOpen}
                  aria-haspopup="menu"
                >
                  <span className="max-w-[120px] truncate">{displayName}</span>
                  <ChevronDown className="w-4 h-4 shrink-0" />
                </button>
                {menuOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 mt-2 w-56 bg-white border border-[#DCD3C4] shadow-sm py-1.5 z-50"
                  >
                    <div className="px-4 py-2 border-b border-[#EFEAE0]">
                      <p className="text-sm font-medium text-[#1E1B18] truncate">{displayName}</p>
                      <p className="text-xs text-[#716A61] truncate">{user.email}</p>
                    </div>
                    <Link
                      to="/cookbook"
                      role="menuitem"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-[#1E1B18] hover:bg-[#F2EDE4]"
                    >
                      <BookOpen className="w-4 h-4 text-[#0F4C54]" />
                      Personal Cookbook
                    </Link>
                    <Link
                      to="/recipes/new"
                      role="menuitem"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-[#1E1B18] hover:bg-[#F2EDE4]"
                    >
                      <PlusCircle className="w-4 h-4 text-[#0F4C54]" />
                      Submit a Recipe
                    </Link>
                    <Link
                      to="/profile"
                      role="menuitem"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-[#1E1B18] hover:bg-[#F2EDE4]"
                    >
                      <User className="w-4 h-4 text-[#0F4C54]" />
                      Account Settings
                    </Link>
                    {isAdmin && (
                      <Link
                        to="/moderation"
                        role="menuitem"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-[#1E1B18] hover:bg-[#F2EDE4]"
                      >
                        <ShieldCheck className="w-4 h-4 text-[#0F4C54]" />
                        Moderation Queue
                      </Link>
                    )}
                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleSignOut}
                      className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-[#9B2C2C] hover:bg-[#FDF2F2] border-t border-[#EFEAE0] mt-1"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/auth"
                className="hidden md:inline-flex items-center px-4 py-2 text-sm font-medium bg-[#0F4C54] text-white hover:bg-[#0A363C] transition-colors whitespace-nowrap shrink-0"
              >
                Sign In
              </Link>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen((o) => !o)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="md:hidden p-2 text-[#1E1B18] hover:bg-[#F2EDE4]"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="md:hidden border-t border-[#DCD3C4] bg-white px-4 py-4 space-y-1">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className="block py-2.5 px-2 text-sm font-medium text-[#1E1B18] hover:bg-[#FAF7F1]"
              >
                {item.label}
              </Link>
            ))}
            <div className="pt-3 mt-2 border-t border-[#EFEAE0] space-y-1">
              {user ? (
                <>
                  <Link
                    to="/cookbook"
                    onClick={() => setMobileOpen(false)}
                    className="block py-2.5 px-2 text-sm font-medium text-[#0F4C54] hover:bg-[#FAF7F1]"
                  >
                    Personal Cookbook
                  </Link>
                  <Link
                    to="/recipes/new"
                    onClick={() => setMobileOpen(false)}
                    className="block py-2.5 px-2 text-sm font-medium text-[#1E1B18] hover:bg-[#FAF7F1]"
                  >
                    Submit a Recipe
                  </Link>
                  <Link
                    to="/profile"
                    onClick={() => setMobileOpen(false)}
                    className="block py-2.5 px-2 text-sm font-medium text-[#1E1B18] hover:bg-[#FAF7F1]"
                  >
                    Account Settings
                  </Link>
                  {isAdmin && (
                    <Link
                      to="/moderation"
                      onClick={() => setMobileOpen(false)}
                      className="block py-2.5 px-2 text-sm font-medium text-[#1E1B18] hover:bg-[#FAF7F1]"
                    >
                      Moderation Queue
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="w-full text-left py-2.5 px-2 text-sm font-medium text-[#9B2C2C] hover:bg-[#FDF2F2]"
                  >
                    Sign Out ({displayName})
                  </button>
                </>
              ) : (
                <Link
                  to="/auth"
                  onClick={() => setMobileOpen(false)}
                  className="block w-full text-center py-2.5 px-4 text-sm font-medium bg-[#0F4C54] text-white"
                >
                  Sign In / Register
                </Link>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1 flex flex-col">{children}</main>

      <footer className="bg-[#0F4C54] text-[#F5EFE6] mt-16 no-print">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-4 gap-10">
          <div className="md:col-span-2">
            <Link to="/" className="font-serif text-2xl font-semibold tracking-tight text-white">
              American Table
            </Link>
            <p className="mt-3 text-sm text-[#D6E4E5] max-w-md leading-relaxed">
              An heirloom digital cookbook documenting 250 regional recipes across all 50 states,
              paired with meal planning, unit-safe grocery lists, and a personal recipe binder saved
              to your account.
            </p>
          </div>
          <div>
            <h3 className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#A9C7CA] mb-3">
              Explore
            </h3>
            <ul className="space-y-2 text-sm text-[#E7F0F1]">
              <li><Link to="/recipes" className="hover:text-white transition-colors">All Recipes</Link></li>
              <li><Link to="/states" className="hover:text-white transition-colors">50 State Guide</Link></li>
              <li><Link to="/recipes/new" className="hover:text-white transition-colors">Submit a Recipe</Link></li>
              <li><Link to="/tools" className="hover:text-white transition-colors">Kitchen Tools</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#A9C7CA] mb-3">
              Your Kitchen
            </h3>
            <ul className="space-y-2 text-sm text-[#E7F0F1]">
              <li><Link to="/cookbook" className="hover:text-white transition-colors">Personal Cookbook</Link></li>
              <li><Link to="/meal-planner" className="hover:text-white transition-colors">Meal Calendar</Link></li>
              <li><Link to="/grocery-lists" className="hover:text-white transition-colors">Grocery Lists</Link></li>
              <li><Link to="/profile" className="hover:text-white transition-colors">Account Settings</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-[#1F636C]">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#BFD5D7]">
            <span>American Table — 50 States · 250 Regional Recipes</span>
            <span>Built by Metrivox Studios</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
