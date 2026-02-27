const db = globalThis.__B44_DB__ || {
  auth: { isAuthenticated: async () => false, me: async () => null },
  entities: new Proxy({}, { get: () => ({ filter: async () => [], get: async () => null, create: async () => ({}), update: async () => ({}), delete: async () => ({}) }) }),
  integrations: { Core: { UploadFile: async () => ({ file_url: '' }) } }
};

import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { useLanguage, LANGUAGES } from './LanguageContext';

import {
  Sun, Moon, Globe, Menu, X, Home, Compass, Map,
  Search, Settings, LogOut, LogIn, ChevronDown, UserCircle, Shield
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { motion, AnimatePresence } from 'framer-motion';

export default function Header() {
  const { language, setLanguage, theme, setTheme, t, isRTL } = useLanguage();
  const [user, setUser] = useState(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const checkAuth = async () => {
      const isAuth = await db.auth.isAuthenticated();
      if (isAuth) {
        const userData = await db.auth.me();
        setUser(userData);
      }
    };
    checkAuth();
  }, []);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navItems = [
    { name: t('home'), path: 'Home', icon: Home },
    { name: t('explore'), path: 'Explore', icon: Compass },
    { name: t('map'), path: 'MapView', icon: Map },
    { name: t('search'), path: 'Search', icon: Search },
    { name: t('profile'), path: 'Profile', icon: UserCircle },
  ];

  const isActive = (path) => location.pathname.includes(path.toLowerCase()) && path !== 'Home' ||
    (path === 'Home' && (location.pathname === '/' || location.pathname.endsWith('/Home')));

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
      scrolled
        ? 'bg-white/95 dark:bg-stone-950/95 backdrop-blur-2xl shadow-xl shadow-amber-900/8 border-b border-amber-200/40 dark:border-amber-900/20'
        : 'bg-transparent'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 lg:h-[70px]">

          {/* Logo */}
          <Link to={createPageUrl('Home')} className="flex items-center gap-3 group shrink-0">
            <div className="relative">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-400 via-amber-500 to-orange-600 flex items-center justify-center shadow-lg shadow-amber-500/40 group-hover:shadow-amber-500/60 group-hover:scale-105 transition-all duration-300">
                <span className="text-xl">𓂀</span>
              </div>
              <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-400 rounded-full border-2 border-white dark:border-stone-950 animate-pulse" />
            </div>
            <div className="hidden sm:block">
              <p className="text-base lg:text-lg font-black tracking-tight bg-gradient-to-r from-amber-600 via-orange-500 to-amber-700 dark:from-amber-400 dark:via-orange-400 dark:to-amber-500 bg-clip-text text-transparent leading-none">
                {t('wondersOfEgypt')}
              </p>
              <p className="text-[10px] text-amber-600/60 dark:text-amber-500/50 font-medium tracking-widest uppercase">
                عجائب مصر
              </p>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center bg-white/60 dark:bg-stone-800/60 backdrop-blur-lg border border-amber-100/80 dark:border-stone-700/60 rounded-2xl px-2 py-1.5 gap-0.5 shadow-sm">
            {navItems.map((item) => {
              const active = isActive(item.path);
              return (
                <Link
                  key={item.path}
                  to={createPageUrl(item.path)}
                  className={`relative px-3 py-2 rounded-xl text-sm font-medium transition-all duration-200 flex items-center gap-1.5 ${
                    active
                      ? 'text-amber-700 dark:text-amber-400'
                      : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100'
                  }`}
                >
                  {active && (
                    <motion.div
                      layoutId="nav-pill"
                      className="absolute inset-0 bg-gradient-to-r from-amber-100 to-orange-100 dark:from-amber-900/40 dark:to-orange-900/30 rounded-xl"
                      transition={{ type: 'spring', bounce: 0.25, duration: 0.4 }}
                    />
                  )}
                  <item.icon className="w-3.5 h-3.5 relative z-10" />
                  <span className="relative z-10">{item.name}</span>
                </Link>
              );
            })}

            {/* Admin link — always visible if logged in as admin */}
            {user?.role === 'admin' && (
              <Link
                to={createPageUrl('Admin')}
                className="relative ml-1 px-3 py-2 rounded-xl text-sm font-semibold flex items-center gap-1.5 bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-md shadow-amber-500/30 hover:shadow-amber-500/50 hover:scale-105 transition-all duration-200"
              >
                <Shield className="w-3.5 h-3.5" />
                {t('admin')}
              </Link>
            )}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-1.5">
            {/* Theme */}
            <button
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="p-2 rounded-xl hover:bg-amber-100 dark:hover:bg-stone-800 transition-colors group"
            >
              <AnimatePresence mode="wait">
                {theme === 'dark' ? (
                  <motion.div key="sun" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.2 }}>
                    <Sun className="w-5 h-5 text-amber-400" />
                  </motion.div>
                ) : (
                  <motion.div key="moon" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }} transition={{ duration: 0.2 }}>
                    <Moon className="w-5 h-5 text-stone-600" />
                  </motion.div>
                )}
              </AnimatePresence>
            </button>

            {/* Language */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex items-center gap-1 px-2.5 py-2 rounded-xl hover:bg-amber-100 dark:hover:bg-stone-800 transition-colors text-stone-600 dark:text-stone-400">
                  <span className="text-base">{LANGUAGES.find(l => l.code === language)?.flag}</span>
                  <ChevronDown className="w-3 h-3" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align={isRTL ? 'start' : 'end'} className="bg-white dark:bg-stone-900 border-amber-200/60 dark:border-stone-700 rounded-2xl shadow-2xl p-1 min-w-[160px]">
                {LANGUAGES.map((lang) => (
                  <DropdownMenuItem
                    key={lang.code}
                    onClick={() => setLanguage(lang.code)}
                    className={`cursor-pointer rounded-xl flex items-center gap-2 px-3 py-2 ${language === lang.code ? 'bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 font-medium' : ''}`}
                  >
                    <span>{lang.flag}</span>
                    <span className="text-sm">{lang.name}</span>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Auth */}
            {user ? (
              <Link to={createPageUrl('Profile')} className="hidden sm:flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-amber-50 dark:hover:bg-stone-800 transition-colors group">
                <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white text-xs font-bold shadow-sm">
                  {user.full_name?.[0]?.toUpperCase() || user.email?.[0]?.toUpperCase() || '?'}
                </div>
                <span className="text-sm font-medium text-stone-700 dark:text-stone-300 max-w-[80px] truncate">
                  {user.full_name?.split(' ')[0] || 'Profile'}
                </span>
              </Link>
            ) : (
              <button
                onClick={() => db.auth.redirectToLogin()}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-white text-sm font-semibold shadow-lg shadow-amber-500/30 hover:shadow-amber-500/50 hover:scale-105 transition-all duration-200"
              >
                <LogIn className="w-4 h-4" />
                {t('login')}
              </button>
            )}

            {/* Mobile Menu */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="lg:hidden p-2 rounded-xl hover:bg-amber-100 dark:hover:bg-stone-800 transition-colors"
            >
              <AnimatePresence mode="wait">
                {isMenuOpen ? (
                  <motion.div key="x" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.15 }}>
                    <X className="w-5 h-5 text-stone-700 dark:text-stone-300" />
                  </motion.div>
                ) : (
                  <motion.div key="menu" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }} transition={{ duration: 0.15 }}>
                    <Menu className="w-5 h-5 text-stone-700 dark:text-stone-300" />
                  </motion.div>
                )}
              </AnimatePresence>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="lg:hidden bg-white/98 dark:bg-stone-950/98 backdrop-blur-2xl border-t border-amber-100 dark:border-stone-800"
          >
            <nav className="max-w-7xl mx-auto px-4 py-4 space-y-1">
              {navItems.map((item) => (
                <Link
                  key={item.path}
                  to={createPageUrl(item.path)}
                  onClick={() => setIsMenuOpen(false)}
                  className="flex items-center gap-3 px-4 py-3 rounded-2xl text-stone-700 dark:text-stone-300 hover:bg-amber-50 dark:hover:bg-stone-800 hover:text-amber-700 dark:hover:text-amber-400 transition-all font-medium"
                >
                  <item.icon className="w-5 h-5" />
                  {item.name}
                </Link>
              ))}
              {user?.role === 'admin' && (
                <Link
                  to={createPageUrl('Admin')}
                  onClick={() => setIsMenuOpen(false)}
                  className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 text-white font-semibold"
                >
                  <Shield className="w-5 h-5" />
                  {t('admin')}
                </Link>
              )}
              {user ? (
                <button
                  onClick={() => db.auth.logout()}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all font-medium"
                >
                  <LogOut className="w-5 h-5" />
                  {t('logout')}
                </button>
              ) : (
                <button
                  onClick={() => db.auth.redirectToLogin()}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 text-white font-semibold"
                >
                  <LogIn className="w-5 h-5" />
                  {t('login')}
                </button>
              )}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}