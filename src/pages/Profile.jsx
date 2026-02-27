import React, { useState, useEffect } from 'react';
import { dbService } from '@/api/dbService';

import { useLanguage, LANGUAGES } from '@/components/LanguageContext';
import { 
  User, Mail, Shield, Calendar, Globe, Moon, Sun, 
  Eye, MapPin, Star, Camera, Loader2, Check, LogOut
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

export default function Profile() {
  const { t, language, setLanguage, theme, setTheme } = useLanguage();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [stats, setStats] = useState({ totalPlaces: 0, featuredPlaces: 0, totalViews: 0 });
  const [editName, setEditName] = useState('');

  useEffect(() => {
    const loadUser = async () => {
      const isAuth = await dbService.auth.isAuthenticated();
      if (!isAuth) {
        dbService.auth.redirectToLogin();
        return;
      }
      const u = await dbService.auth.me();
      setUser(u);
      setEditName(u.full_name || '');

      // Load stats if admin
      if (u.role === 'admin') {
        const places = await dbService.entities.Place.list();
        setStats({
          totalPlaces: places.length,
          featuredPlaces: places.filter(p => p.is_featured).length,
          totalViews: places.reduce((s, p) => s + (p.views_count || 0), 0),
        });
      }
      setLoading(false);
    };
    loadUser();
  }, []);

  const handleSavePreferences = async () => {
    setSaving(true);
    await dbService.auth.updateMe({
      preferred_language: language,
      preferred_theme: theme,
    });
    toast.success(t('save'));
    setSaving(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-10 h-10 text-amber-500 animate-spin" />
      </div>
    );
  }

  if (!user) return null;

  const initial = user.full_name?.[0]?.toUpperCase() || user.email?.[0]?.toUpperCase() || '?';

  return (
    <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Profile Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative rounded-3xl overflow-hidden"
        >
          {/* Cover */}
          <div className="h-40 bg-gradient-to-r from-amber-400 via-orange-400 to-amber-600 relative">
            <div className="absolute inset-0 opacity-20"
              style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='white' fill-opacity='0.4'%3E%3Cpolygon points='30,5 55,50 5,50'/%3E%3C/g%3E%3C/svg%3E\")", backgroundSize: '40px' }}
            />
          </div>

          {/* Profile Content */}
          <div className="bg-white dark:bg-stone-800 px-6 pb-6 border border-amber-100 dark:border-stone-700 rounded-b-3xl">
            <div className="flex flex-col sm:flex-row sm:items-end gap-4 -mt-12">
              {/* Avatar */}
              <div className="relative">
                <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-white text-3xl font-bold shadow-xl border-4 border-white dark:border-stone-800">
                  {initial}
                </div>
                {user.role === 'admin' && (
                  <div className="absolute -bottom-2 -right-2 w-7 h-7 bg-amber-500 rounded-full flex items-center justify-center border-2 border-white dark:border-stone-800">
                    <Shield className="w-4 h-4 text-white" />
                  </div>
                )}
              </div>

              {/* Info */}
              <div className="flex-1 sm:mb-2">
                <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                  <h1 className="text-2xl font-bold text-stone-800 dark:text-stone-100">
                    {user.full_name || 'User'}
                  </h1>
                  <Badge className={user.role === 'admin' ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400' : 'bg-blue-100 text-blue-800'}>
                    {user.role === 'admin' ? t('admins') : t('users')}
                  </Badge>
                </div>
                <p className="text-stone-500 dark:text-stone-400 flex items-center gap-1 mt-1">
                  <Mail className="w-4 h-4" />
                  {user.email}
                </p>
                <p className="text-stone-400 dark:text-stone-500 text-sm flex items-center gap-1 mt-1">
                  <Calendar className="w-4 h-4" />
                  {t('createdAt')}: {new Date(user.created_date).toLocaleDateString()}
                </p>
              </div>

              <Button
                variant="outline"
                onClick={() => dbService.auth.logout()}
                className="border-red-200 text-red-600 hover:bg-red-50 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-900/20"
              >
                <LogOut className="w-4 h-4 ml-2 rtl:mr-2 rtl:ml-0" />
                {t('logout')}
              </Button>
            </div>
          </div>
        </motion.div>

        {/* Stats (Admin only) */}
        {user.role === 'admin' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="grid grid-cols-3 gap-4"
          >
            {[
              { label: t('totalPlaces'), value: stats.totalPlaces, icon: MapPin, color: 'amber' },
              { label: t('totalViews'), value: stats.totalViews, icon: Eye, color: 'blue' },
              { label: t('featuredPlaces'), value: stats.featuredPlaces, icon: Star, color: 'purple' },
            ].map((stat, i) => (
              <div key={i} className="bg-white dark:bg-stone-800 rounded-2xl p-5 border border-amber-100 dark:border-stone-700 text-center">
                <div className={`w-10 h-10 mx-auto mb-2 rounded-xl bg-${stat.color}-100 dark:bg-${stat.color}-900/30 flex items-center justify-center`}>
                  <stat.icon className={`w-5 h-5 text-${stat.color}-600 dark:text-${stat.color}-400`} />
                </div>
                <p className="text-2xl font-bold text-stone-800 dark:text-stone-100">{stat.value.toLocaleString()}</p>
                <p className="text-sm text-stone-500 dark:text-stone-400">{stat.label}</p>
              </div>
            ))}
          </motion.div>
        )}

        {/* Preferences */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white dark:bg-stone-800 rounded-2xl p-6 border border-amber-100 dark:border-stone-700 space-y-6"
        >
          <h2 className="text-xl font-bold text-stone-800 dark:text-stone-100 flex items-center gap-2">
            ⚙️ {t('settings')}
          </h2>

          {/* Language */}
          <div className="space-y-2">
            <Label className="flex items-center gap-2 text-stone-700 dark:text-stone-300">
              <Globe className="w-4 h-4" />
              {t('language')}
            </Label>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
              {LANGUAGES.map((lang) => (
                <button
                  key={lang.code}
                  onClick={() => setLanguage(lang.code)}
                  className={`flex flex-col items-center gap-1 p-3 rounded-xl border-2 transition-all duration-200 ${
                    language === lang.code
                      ? 'border-amber-500 bg-amber-50 dark:bg-amber-900/20'
                      : 'border-stone-200 dark:border-stone-700 hover:border-amber-300'
                  }`}
                >
                  <span className="text-2xl">{lang.flag}</span>
                  <span className="text-xs font-medium text-stone-700 dark:text-stone-300">{lang.name}</span>
                  {language === lang.code && (
                    <Check className="w-3 h-3 text-amber-500" />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Theme */}
          <div className="space-y-2">
            <Label className="flex items-center gap-2 text-stone-700 dark:text-stone-300">
              {theme === 'dark' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
              {t(theme === 'dark' ? 'darkMode' : 'lightMode')}
            </Label>
            <div className="flex gap-3">
              <button
                onClick={() => setTheme('light')}
                className={`flex-1 flex items-center justify-center gap-2 p-4 rounded-xl border-2 transition-all ${
                  theme === 'light' ? 'border-amber-500 bg-amber-50' : 'border-stone-200 dark:border-stone-700'
                }`}
              >
                <Sun className="w-5 h-5 text-amber-500" />
                <span className="font-medium text-stone-700 dark:text-stone-300">{t('lightMode')}</span>
              </button>
              <button
                onClick={() => setTheme('dark')}
                className={`flex-1 flex items-center justify-center gap-2 p-4 rounded-xl border-2 transition-all ${
                  theme === 'dark' ? 'border-amber-500 bg-amber-900/20' : 'border-stone-200 dark:border-stone-700'
                }`}
              >
                <Moon className="w-5 h-5 text-amber-400" />
                <span className="font-medium text-stone-700 dark:text-stone-300">{t('darkMode')}</span>
              </button>
            </div>
          </div>

          <Button
            onClick={handleSavePreferences}
            disabled={saving}
            className="w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white rounded-xl py-6 text-base font-semibold shadow-lg shadow-amber-500/30"
          >
            {saving ? <Loader2 className="w-5 h-5 animate-spin ml-2 rtl:mr-2 rtl:ml-0" /> : <Check className="w-5 h-5 ml-2 rtl:mr-2 rtl:ml-0" />}
            {t('save')}
          </Button>
        </motion.div>
      </div>
    </div>
  );
}