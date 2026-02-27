import React, { useState, useEffect } from 'react';
import { dbService } from '@/api/dbService';

import { useLanguage } from '@/components/LanguageContext';
import { 
  LayoutDashboard, MapPin, Users, Megaphone, Settings, 
  Plus, Trash2, Edit, Eye, Loader2, Shield, ChevronRight,
  BarChart3, Globe, Star, RefreshCw
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { motion } from 'framer-motion';

import AdminPlaces from '@/components/admin/AdminPlaces';
import AdminUsers from '@/components/admin/AdminUsers';
import AdminAnnouncements from '@/components/admin/AdminAnnouncements';
import AdminSettings from '@/components/admin/AdminSettings';
import AdminStats from '@/components/admin/AdminStats';

export default function Admin() {
  const { t } = useLanguage();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalPlaces: 0,
    totalViews: 0,
    totalUsers: 0,
    featuredPlaces: 0,
  });

  useEffect(() => {
    const checkAdmin = async () => {
      const isAuth = await dbService.auth.isAuthenticated();
      if (isAuth) {
        const userData = await dbService.auth.me();
        if (userData.role === 'admin') {
          setUser(userData);
          await loadStats();
        }
      }
      setLoading(false);
    };
    checkAdmin();
  }, []);

  const loadStats = async () => {
    const places = await dbService.entities.Place.list();
    const users = await dbService.entities.User.list();
    
    setStats({
      totalPlaces: places.length,
      totalViews: places.reduce((sum, p) => sum + (p.views_count || 0), 0),
      totalUsers: users.length,
      featuredPlaces: places.filter(p => p.is_featured).length,
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-10 h-10 text-amber-500 animate-spin" />
      </div>
    );
  }

  if (!user || user.role !== 'admin') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-4">
        <div className="w-24 h-24 mb-6 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
          <Shield className="w-12 h-12 text-red-600 dark:text-red-400" />
        </div>
        <h1 className="text-2xl font-bold text-stone-800 dark:text-stone-200 mb-2">
          غير مصرح
        </h1>
        <p className="text-stone-600 dark:text-stone-400">
          ليس لديك صلاحية الوصول لهذه الصفحة
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-stone-800 dark:text-stone-100 mb-2">
            ⚙️ {t('admin')}
          </h1>
          <p className="text-stone-600 dark:text-stone-400">
            مرحباً {user.full_name}
          </p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            { label: t('totalPlaces'), value: stats.totalPlaces, icon: MapPin, color: 'amber' },
            { label: t('totalViews'), value: stats.totalViews, icon: Eye, color: 'blue' },
            { label: t('users'), value: stats.totalUsers, icon: Users, color: 'green' },
            { label: t('featuredPlaces'), value: stats.featuredPlaces, icon: Star, color: 'purple' },
          ].map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className={`bg-white dark:bg-stone-800 rounded-xl p-5 border border-amber-100 dark:border-stone-700 shadow-sm`}
            >
              <div className={`w-10 h-10 rounded-lg bg-${stat.color}-100 dark:bg-${stat.color}-900/30 flex items-center justify-center mb-3`}>
                <stat.icon className={`w-5 h-5 text-${stat.color}-600 dark:text-${stat.color}-400`} />
              </div>
              <p className="text-2xl font-bold text-stone-800 dark:text-stone-100">
                {stat.value.toLocaleString()}
              </p>
              <p className="text-sm text-stone-500 dark:text-stone-400">
                {stat.label}
              </p>
            </motion.div>
          ))}
        </div>

        {/* Main Tabs */}
        <Tabs defaultValue="places" className="space-y-6">
          <TabsList className="bg-white dark:bg-stone-800 p-1 rounded-xl border border-amber-100 dark:border-stone-700">
            <TabsTrigger 
              value="places" 
              className="data-[state=active]:bg-amber-500 data-[state=active]:text-white rounded-lg"
            >
              <MapPin className="w-4 h-4 ml-2 rtl:mr-2 rtl:ml-0" />
              {t('places')}
            </TabsTrigger>
            <TabsTrigger 
              value="users"
              className="data-[state=active]:bg-amber-500 data-[state=active]:text-white rounded-lg"
            >
              <Users className="w-4 h-4 ml-2 rtl:mr-2 rtl:ml-0" />
              {t('users')}
            </TabsTrigger>
            <TabsTrigger 
              value="announcements"
              className="data-[state=active]:bg-amber-500 data-[state=active]:text-white rounded-lg"
            >
              <Megaphone className="w-4 h-4 ml-2 rtl:mr-2 rtl:ml-0" />
              {t('announcements')}
            </TabsTrigger>
            <TabsTrigger 
              value="stats"
              className="data-[state=active]:bg-amber-500 data-[state=active]:text-white rounded-lg"
            >
              <BarChart3 className="w-4 h-4 ml-2 rtl:mr-2 rtl:ml-0" />
              {t('statistics')}
            </TabsTrigger>
            <TabsTrigger 
              value="settings"
              className="data-[state=active]:bg-amber-500 data-[state=active]:text-white rounded-lg"
            >
              <Settings className="w-4 h-4 ml-2 rtl:mr-2 rtl:ml-0" />
              {t('settings')}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="places">
            <AdminPlaces />
          </TabsContent>

          <TabsContent value="users">
            <AdminUsers />
          </TabsContent>

          <TabsContent value="announcements">
            <AdminAnnouncements />
          </TabsContent>

          <TabsContent value="stats">
            <AdminStats />
          </TabsContent>

          <TabsContent value="settings">
            <AdminSettings />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}