import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LogOut,
  User,
  Sun,
  Moon,
  ChevronDown,
  Settings,
} from 'lucide-react';
import { authStorage } from '../services/api';

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview' },
  { id: 'analytics', label: 'Analytics' },
  { id: 'cash', label: 'Cash Notepad' },
];

/**
 * Institutional Minimalist Navbar Component.
 *
 * Left: Minimalist brand wordmark (`Variance Tracker`).
 * Center: Clean underlined navigation links (`Overview`, `Analytics`, `Cash Notepad`).
 * Right: Theme Toggle + User Profile trigger with dropdown (Profile & Settings + Logout).
 */
export function Navbar({
  currentUser,
  activeTab = 'overview',
  onChangeTab,
  onOpenAuth,
  onLogout,
  theme: controlledTheme,
  onToggleTheme,
}) {
  // Synchronize auth state from prop and localStorage session
  const [user, setUser] = useState(() => currentUser || authStorage.getUser());

  useEffect(() => {
    const activeUser = currentUser || authStorage.getUser();
    setUser(activeUser);
  }, [currentUser]);

  useEffect(() => {
    const handleAuthChange = () => {
      setUser(authStorage.getUser());
    };

    window.addEventListener('storage', handleAuthChange);
    window.addEventListener('auth_state_change', handleAuthChange);

    return () => {
      window.removeEventListener('storage', handleAuthChange);
      window.removeEventListener('auth_state_change', handleAuthChange);
    };
  }, []);

  const displayUsername = user?.email
    ? user.email.split('@')[0]
    : (user?.name || 'Guest User');

  // Profile Dropdown State & Outside-Click Closing
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const profileMenuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target)) {
        setIsProfileOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsProfileOpen(false);
      }
    };

    if (isProfileOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('touchstart', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isProfileOpen]);

  // Theme State & DOM <html> class toggle
  const [theme, setTheme] = useState(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('theme');
        if (saved === 'light' || saved === 'dark') return saved;
        return document.documentElement.classList.contains('dark') ? 'dark' : 'dark';
      } catch {
        return 'dark';
      }
    }
    return 'dark';
  });

  useEffect(() => {
    if (controlledTheme && controlledTheme !== theme) {
      setTheme(controlledTheme);
    }
  }, [controlledTheme, theme]);

  const handleToggleTheme = useCallback(() => {
    const root = document.documentElement;
    const isDark = root.classList.contains('dark');
    const nextTheme = isDark ? 'light' : 'dark';

    if (nextTheme === 'dark') {
      root.classList.add('dark');
      root.classList.remove('light');
    } else {
      root.classList.remove('dark');
      root.classList.add('light');
    }

    try {
      localStorage.setItem('theme', nextTheme);
    } catch (e) {
      console.warn('Failed to save theme in localStorage:', e);
    }

    setTheme(nextTheme);

    if (onToggleTheme) {
      onToggleTheme();
    }
  }, [onToggleTheme]);

  return (
    <header className="sticky top-0 z-40 bg-[#F8F7F4]/90 dark:bg-[#0A0B0D]/90 backdrop-blur-md border-b border-[#16181D]/[0.08] dark:border-white/[0.08] transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        
        {/* Left: Minimalist Brand Wordmark */}
        <button
          type="button"
          onClick={() => onChangeTab && onChangeTab('overview')}
          className="flex items-center gap-3 text-left cursor-pointer group shrink-0"
        >
          <span className="w-2 h-2 rounded-full bg-[#9E7B3B] dark:bg-[#C9A86A]" />
          <span className="font-editorial text-lg sm:text-xl font-semibold tracking-tight text-[#16181D] dark:text-[#F4F3EF]">
            Variance Tracker
          </span>
        </button>

        {/* Center: Clean Underlined Navigation Links */}
        <nav className="hidden md:flex items-center space-x-8 h-full">
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeTab && onChangeTab(item.id)}
                className={`relative h-full flex items-center text-xs tracking-wide transition-colors duration-150 cursor-pointer ${
                  isActive
                    ? 'text-[#16181D] dark:text-[#F4F3EF] font-semibold'
                    : 'text-[#64676E] dark:text-[#8E929B] hover:text-[#16181D] dark:hover:text-[#F4F3EF] font-medium'
                }`}
              >
                <span>{item.label}</span>
                {isActive && (
                  <motion.div
                    layoutId="navbar-active-underline"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#9E7B3B] dark:bg-[#C9A86A]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Right: Theme Toggle + User Profile Trigger */}
        <div className="flex items-center gap-2.5 shrink-0">
          {/* Theme Toggle */}
          <button
            type="button"
            id="theme-toggle"
            onClick={handleToggleTheme}
            aria-label="Toggle Light/Dark Theme"
            title={theme === 'dark' ? 'Switch to Alabaster Light' : 'Switch to Obsidian Dark'}
            className="p-2 rounded-lg text-[#64676E] dark:text-[#8E929B] hover:text-[#16181D] dark:hover:text-[#F4F3EF] bg-white dark:bg-[#121418] border border-[#16181D]/[0.1] dark:border-white/[0.08] hover:border-[#9E7B3B]/40 dark:hover:border-[#C9A86A]/40 transition-colors cursor-pointer"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-[#C9A86A]" strokeWidth={1.5} />
            ) : (
              <Moon className="w-4 h-4 text-[#9E7B3B]" strokeWidth={1.5} />
            )}
          </button>

          {/* User Profile Trigger & Dropdown */}
          {user ? (
            <div className="relative" ref={profileMenuRef}>
              <button
                type="button"
                onClick={() => setIsProfileOpen((prev) => !prev)}
                className={`px-3 py-1.5 rounded-lg border text-xs flex items-center gap-2.5 transition-colors cursor-pointer ${
                  isProfileOpen || activeTab === 'profile'
                    ? 'bg-white dark:bg-[#121418] border-[#9E7B3B] dark:border-[#C9A86A] text-[#16181D] dark:text-[#F4F3EF]'
                    : 'bg-white dark:bg-[#121418] border-[#16181D]/[0.1] dark:border-white/[0.08] hover:border-[#16181D]/20 dark:hover:border-white/20 text-[#16181D] dark:text-[#F4F3EF]'
                }`}
                aria-expanded={isProfileOpen}
                aria-haspopup="true"
                title="Open Profile Menu"
              >
                <div className="w-5 h-5 rounded-full bg-[#9E7B3B]/10 dark:bg-[#C9A86A]/15 border border-[#9E7B3B]/40 dark:border-[#C9A86A]/40 flex items-center justify-center text-[#9E7B3B] dark:text-[#C9A86A] font-mono text-[10px] font-semibold shrink-0">
                  {displayUsername.charAt(0).toUpperCase()}
                </div>
                <span className="font-medium max-w-[120px] sm:max-w-[160px] truncate">
                  {displayUsername}
                </span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-[#64676E] dark:text-[#8E929B] transition-transform duration-200 ${
                    isProfileOpen ? 'rotate-180 text-[#9E7B3B] dark:text-[#C9A86A]' : ''
                  }`}
                  strokeWidth={1.5}
                />
              </button>

              <AnimatePresence>
                {isProfileOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.98 }}
                    transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute right-0 top-full mt-2 w-64 rounded-xl bg-white dark:bg-[#121418] border border-[#16181D]/[0.1] dark:border-white/[0.1] shadow-[0_18px_45px_-12px_rgba(0,0,0,0.45)] z-50 overflow-hidden"
                  >
                    <div className="p-4 border-b border-[#16181D]/[0.08] dark:border-white/[0.08]">
                      <p className="text-[10px] font-mono uppercase tracking-[0.14em] text-[#64676E] dark:text-[#8E929B]">
                        Signed in as
                      </p>
                      <p
                        className="text-xs font-semibold text-[#16181D] dark:text-[#F4F3EF] truncate mt-1"
                        title={user?.email || 'guest@example.com'}
                      >
                        {user?.email || 'guest@example.com'}
                      </p>
                    </div>

                    <div className="p-1.5 space-y-0.5">
                      <button
                        type="button"
                        onClick={() => {
                          setIsProfileOpen(false);
                          if (onChangeTab) onChangeTab('profile');
                        }}
                        className="w-full px-3 py-2 rounded-lg text-xs text-left text-[#16181D] dark:text-[#F4F3EF] hover:bg-[#F8F7F4] dark:hover:bg-white/[0.04] transition-colors flex items-center gap-2.5 cursor-pointer"
                      >
                        <Settings className="w-3.5 h-3.5 text-[#9E7B3B] dark:text-[#C9A86A]" strokeWidth={1.5} />
                        <span>Profile &amp; Guardrails</span>
                      </button>

                      {/* Mobile quick navigation links */}
                      <div className="md:hidden border-t border-[#16181D]/[0.06] dark:border-white/[0.06] my-1 pt-1">
                        {NAV_ITEMS.map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => {
                              setIsProfileOpen(false);
                              if (onChangeTab) onChangeTab(item.id);
                            }}
                            className={`w-full px-3 py-2 rounded-lg text-xs text-left transition-colors cursor-pointer ${
                              activeTab === item.id
                                ? 'text-[#9E7B3B] dark:text-[#C9A86A] font-semibold bg-[#9E7B3B]/5 dark:bg-[#C9A86A]/5'
                                : 'text-[#64676E] dark:text-[#8E929B] hover:bg-[#F8F7F4] dark:hover:bg-white/[0.04]'
                            }`}
                          >
                            {item.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="p-1.5 border-t border-[#16181D]/[0.08] dark:border-white/[0.08]">
                      <button
                        type="button"
                        onClick={() => {
                          setIsProfileOpen(false);
                          if (onLogout) onLogout();
                        }}
                        className="w-full px-3 py-2 rounded-lg text-xs text-left text-[#B84A52] dark:text-[#D1666E] hover:bg-[#B84A52]/10 transition-colors flex items-center gap-2.5 font-medium cursor-pointer"
                      >
                        <LogOut className="w-3.5 h-3.5" strokeWidth={1.5} />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <button
              onClick={onOpenAuth}
              className="px-4 py-1.5 rounded-lg text-xs font-semibold text-white dark:text-[#0A0B0D] bg-[#9E7B3B] hover:bg-[#8A6A30] dark:bg-[#C9A86A] dark:hover:bg-[#D6B87E] transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <User className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>Sign In</span>
            </button>
          )}
        </div>
      </div>

      {/* Compact Mobile Tab Strip */}
      <div className="md:hidden border-t border-[#16181D]/[0.06] dark:border-white/[0.06] px-4 flex items-center justify-around">
        {NAV_ITEMS.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChangeTab && onChangeTab(item.id)}
              className={`relative py-2.5 px-2 text-xs transition-colors cursor-pointer ${
                isActive
                  ? 'text-[#16181D] dark:text-[#F4F3EF] font-semibold'
                  : 'text-[#64676E] dark:text-[#8E929B]'
              }`}
            >
              <span>{item.label}</span>
              {isActive && (
                <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#9E7B3B] dark:bg-[#C9A86A]" />
              )}
            </button>
          );
        })}
      </div>
    </header>
  );
}

export default Navbar;
