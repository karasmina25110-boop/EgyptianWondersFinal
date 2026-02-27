import React, { useState, useEffect, useRef } from 'react';
import { dbService } from '@/api/dbService';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';

import { useLanguage } from '@/components/LanguageContext';
import PlaceCard from '@/components/PlaceCard';
import { fetchRandomEgyptianPlace } from '@/components/WikipediaService';
import {
  Compass, Map, Search, Bot, Sparkles,
  ArrowRight, ArrowLeft, ChevronDown, Loader2,
  TrendingUp, Clock, Star, Globe, Zap, Eye
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { motion, useScroll, useTransform } from 'framer-motion';

const HERO_IMAGES = [
  'https://images.unsplash.com/photo-1539650116574-8efeb43e2750?w=1920&q=80',
  'https://images.unsplash.com/photo-1568322445389-f64ac2515020?w=1920&q=80',
  'https://images.unsplash.com/photo-1553913861-c0fddf2619ee?w=1920&q=80',
];

function StatCounter({ end, label, icon: Icon, color }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        let start = 0;
        const step = Math.ceil(end / 50);
        const timer = setInterval(() => {
          start = Math.min(start + step, end);
          setCount(start);
          if (start >= end) clearInterval(timer);
        }, 30);
      }
    }, { threshold: 0.5 });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [end]);

  return (
    <div ref={ref} className="text-center group">
      <div className={`w-14 h-14 mx-auto mb-3 rounded-2xl ${color} flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300`}>
        <Icon className="w-7 h-7 text-white" />
      </div>
      <p className="text-3xl lg:text-4xl font-black text-white">{count.toLocaleString()}+</p>
      <p className="text-amber-200/80 text-sm mt-1 font-medium">{label}</p>
    </div>
  );
}

export default function Home() {
  const { t, isRTL } = useLanguage();
  const [featuredPlaces, setFeaturedPlaces] = useState([]);
  const [recentPlaces, setRecentPlaces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetching, setFetching] = useState(false);
  const [heroImg, setHeroImg] = useState(0);
  const [totalPlaces, setTotalPlaces] = useState(0);
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] });
  const heroY = useTransform(scrollYProgress, [0, 1], ['0%', '30%']);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  useEffect(() => {
    const loadPlaces = async () => {
      const [featured, recent, all] = await Promise.all([
        dbService.entities.Place.filter({ is_featured: true }, '-views_count', 6),
        dbService.entities.Place.list('-created_date', 8),
        dbService.entities.Place.list('', 200),
      ]);
      setFeaturedPlaces(featured);
      setRecentPlaces(recent);
      setTotalPlaces(all.length);
      setLoading(false);
    };
    loadPlaces();

    const heroTimer = setInterval(() => setHeroImg(i => (i + 1) % HERO_IMAGES.length), 5000);
    const wikiTimer = setInterval(async () => {
      setFetching(true);
      await fetchRandomEgyptianPlace();
      const recent = await dbService.entities.Place.list('-created_date', 8);
      setRecentPlaces(recent);
      setFetching(false);
    }, 60000);

    return () => { clearInterval(heroTimer); clearInterval(wikiTimer); };
  }, []);

  const Arrow = isRTL ? ArrowLeft : ArrowRight;

  const features = [
    { icon: Compass, title: t('explore'), desc: 'اكتشف أماكن نادرة ومجهولة', path: 'Explore', color: 'from-amber-400 to-orange-500', bg: 'from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20', emoji: '🏛️' },
    { icon: Map, title: t('map'), desc: 'تجول على الخريطة التفاعلية', path: 'MapView', color: 'from-emerald-400 to-teal-500', bg: 'from-emerald-50 to-teal-50 dark:from-emerald-900/20 dark:to-teal-900/20', emoji: '🗺️' },
    { icon: Search, title: t('search'), desc: 'ابحث وأضف من ويكيبيديا فوراً', path: 'Search', color: 'from-blue-400 to-indigo-500', bg: 'from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20', emoji: '🔍' },
    { icon: Bot, title: t('askAI'), desc: 'تحدث مع مرشدك الذكي', path: 'AskAI', color: 'from-purple-400 to-pink-500', bg: 'from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20', emoji: '🤖' },
  ];

  const categories = [
    { label: 'أثري', emoji: '🏛️', path: 'Explore?cat=archaeological', color: 'bg-amber-100 dark:bg-amber-900/30 text-amber-800 dark:text-amber-300' },
    { label: 'طبيعي', emoji: '🌿', path: 'Explore?cat=natural', color: 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-800 dark:text-emerald-300' },
    { label: 'تاريخي', emoji: '🏰', path: 'Explore?cat=historical', color: 'bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300' },
    { label: 'ديني', emoji: '🕌', path: 'Explore?cat=religious', color: 'bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-300' },
    { label: 'ثقافي', emoji: '🎭', path: 'Explore?cat=cultural', color: 'bg-pink-100 dark:bg-pink-900/30 text-pink-800 dark:text-pink-300' },
  ];

  return (
    <div className="min-h-screen">

      {/* ═══════════════════════════════════════ HERO ══════════════════════════════════════ */}
      <section ref={heroRef} className="relative h-screen min-h-[600px] max-h-[900px] overflow-hidden flex items-center">
        {/* Background - parallax images */}
        <motion.div className="absolute inset-0 z-0" style={{ y: heroY }}>
          {HERO_IMAGES.map((src, i) => (
            <motion.img
              key={src}
              src={src}
              alt=""
              className="absolute inset-0 w-full h-full object-cover"
              initial={{ opacity: 0 }}
              animate={{ opacity: heroImg === i ? 1 : 0 }}
              transition={{ duration: 1.5 }}
            />
          ))}
          {/* Layered overlays */}
          <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/50 to-black/30" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/20" />
          <div className="absolute bottom-0 left-0 right-0 h-40 bg-gradient-to-t from-amber-50 dark:from-stone-950 to-transparent" />
        </motion.div>

        {/* Floating decorative shapes */}
        <div className="absolute inset-0 z-[1] pointer-events-none overflow-hidden">
          <motion.div
            animate={{ y: [0, -20, 0], rotate: [0, 5, 0] }}
            transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute top-1/4 right-[10%] w-32 h-32 rounded-full bg-amber-400/10 blur-2xl"
          />
          <motion.div
            animate={{ y: [0, 20, 0], rotate: [0, -5, 0] }}
            transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
            className="absolute top-1/2 right-[20%] w-48 h-48 rounded-full bg-orange-300/10 blur-3xl"
          />
          {/* Egyptian Eye decoration */}
          <div className="absolute top-1/3 right-[8%] hidden lg:flex flex-col items-center gap-2 opacity-20">
            <span className="text-[80px] leading-none">𓂀</span>
          </div>
          {/* Pyramid silhouette */}
          <div className="absolute bottom-[15%] left-[5%] hidden lg:block opacity-10">
            <svg width="120" height="80" viewBox="0 0 120 80" fill="currentColor" className="text-amber-400">
              <polygon points="60,0 0,80 120,80" />
            </svg>
          </div>
        </div>

        {/* Hero Content */}
        <motion.div
          style={{ opacity: heroOpacity }}
          className="relative z-10 px-6 sm:px-10 lg:px-16 max-w-7xl mx-auto w-full"
        >
          <motion.div
            initial={{ opacity: 0, x: isRTL ? 60 : -60 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.9, ease: 'easeOut' }}
            className="max-w-3xl"
          >
            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-amber-500/20 backdrop-blur-md border border-amber-400/40 text-amber-300 text-sm font-medium mb-6"
            >
              <Sparkles className="w-4 h-4 fill-amber-400" />
              <span>اكتشف ما يخفيه الزمن</span>
              <span className="w-1.5 h-1.5 bg-amber-400 rounded-full animate-pulse" />
            </motion.div>

            {/* Title */}
            <h1 className="text-5xl sm:text-6xl lg:text-7xl xl:text-8xl font-black text-white leading-[0.9] mb-6 tracking-tight">
              <span className="block">{t('wondersOfEgypt')}</span>
              <span className="block mt-2 bg-gradient-to-r from-amber-400 via-orange-300 to-yellow-400 bg-clip-text text-transparent">
                🏺 عجائب مصر
              </span>
            </h1>

            <p className="text-lg sm:text-xl text-white/75 mb-10 leading-relaxed max-w-xl">
              {t('welcomeMessage')}
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-wrap gap-4">
              <Link to={createPageUrl('Explore')}>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.97 }}
                  className="flex items-center gap-2 px-7 py-4 rounded-2xl bg-gradient-to-r from-amber-500 via-amber-500 to-orange-500 text-white text-base font-bold shadow-xl shadow-amber-500/40 hover:shadow-amber-500/60 transition-shadow"
                >
                  <Compass className="w-5 h-5" />
                  {t('exploreNow')}
                  <Arrow className="w-5 h-5" />
                </motion.button>
              </Link>
              <Link to={createPageUrl('MapView')}>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.97 }}
                  className="flex items-center gap-2 px-7 py-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/25 text-white text-base font-semibold hover:bg-white/20 transition-colors"
                >
                  <Map className="w-5 h-5" />
                  {t('map')}
                </motion.button>
              </Link>
            </div>
          </motion.div>
        </motion.div>

        {/* Hero image dots */}
        <div className="absolute bottom-20 left-1/2 -translate-x-1/2 z-10 flex gap-2">
          {HERO_IMAGES.map((_, i) => (
            <button key={i} onClick={() => setHeroImg(i)} className={`h-1.5 rounded-full transition-all duration-300 ${heroImg === i ? 'w-8 bg-amber-400' : 'w-2 bg-white/40'}`} />
          ))}
        </div>

        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5 }}
          className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-1"
        >
          <span className="text-white/40 text-xs tracking-widest uppercase">scroll</span>
          <ChevronDown className="w-5 h-5 text-white/40 animate-bounce" />
        </motion.div>
      </section>

      {/* ═══════════════════════════════════════ STATS ═════════════════════════════════════ */}
      <section className="relative py-16 bg-gradient-to-r from-amber-600 via-orange-500 to-amber-700 overflow-hidden">
        <div className="absolute inset-0 opacity-10"
          style={{ backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize: '30px 30px' }}
        />
        <div className="max-w-5xl mx-auto px-4 grid grid-cols-2 lg:grid-cols-4 gap-8">
          <StatCounter end={totalPlaces || 50} label="مكان تم توثيقه" icon={Map} color="bg-white/20" />
          <StatCounter end={7000} label="سنة من التاريخ" icon={Clock} color="bg-white/20" />
          <StatCounter end={3} label="لغات مدعومة" icon={Globe} color="bg-white/20" />
          <StatCounter end={9} label="تصنيفات" icon={Star} color="bg-white/20" />
        </div>
      </section>

      {/* ══════════════════════════════════════ CATEGORIES ═════════════════════════════════ */}
      <section className="py-14 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-black text-stone-900 dark:text-stone-100">استكشف حسب النوع</h2>
            <p className="text-stone-500 dark:text-stone-400 text-sm mt-1">اختر الفئة التي تهمك</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-3">
          {categories.map((cat, i) => (
            <motion.div key={cat.label} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.07 }}>
              <Link to={createPageUrl(cat.path)}>
                <motion.div whileHover={{ scale: 1.08, y: -3 }} whileTap={{ scale: 0.97 }}
                  className={`flex items-center gap-2 px-5 py-3 rounded-2xl font-semibold text-sm cursor-pointer transition-all duration-200 border border-transparent hover:shadow-lg ${cat.color}`}
                >
                  <span className="text-xl">{cat.emoji}</span>
                  {cat.label}
                </motion.div>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ════════════════════════════════════ FEATURES GRID ════════════════════════════════ */}
      <section className="py-10 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <motion.span
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 text-sm font-semibold mb-4"
          >
            <Zap className="w-4 h-4" />
            مزايا الموقع
          </motion.span>
          <motion.h2
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-3xl sm:text-4xl font-black text-stone-900 dark:text-stone-100"
          >
            كل ما تحتاجه في مكان واحد
          </motion.h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {features.map((feature, index) => (
            <motion.div
              key={feature.path}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1, type: 'spring', damping: 20 }}
              whileHover={{ y: -8 }}
            >
              <Link to={createPageUrl(feature.path)}>
                <div className={`relative p-6 rounded-3xl bg-gradient-to-br ${feature.bg} border border-transparent hover:border-stone-200 dark:hover:border-stone-700 hover:shadow-2xl transition-all duration-400 overflow-hidden group h-full`}>
                  {/* Glow blob */}
                  <div className={`absolute -top-6 -right-6 w-24 h-24 rounded-full bg-gradient-to-br ${feature.color} opacity-20 group-hover:opacity-40 blur-xl transition-opacity duration-500`} />

                  <div className={`relative w-14 h-14 rounded-2xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-5 shadow-lg group-hover:scale-110 group-hover:rotate-6 transition-all duration-300`}>
                    <feature.icon className="w-7 h-7 text-white" />
                  </div>

                  <div className="absolute top-4 right-4 text-3xl opacity-20 group-hover:opacity-40 transition-opacity">
                    {feature.emoji}
                  </div>

                  <h3 className="text-lg font-black text-stone-900 dark:text-stone-100 mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-stone-600 dark:text-stone-400 text-sm leading-relaxed">
                    {feature.desc}
                  </p>

                  <div className={`mt-4 flex items-center gap-1 text-sm font-semibold bg-gradient-to-r ${feature.color} bg-clip-text text-transparent`}>
                    ابدأ الآن
                    <Arrow className="w-4 h-4" />
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ═══════════════════════════════════ FEATURED PLACES ══════════════════════════════ */}
      {featuredPlaces.length > 0 && (
        <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          <div className="flex items-end justify-between mb-10">
            <div>
              <span className="inline-flex items-center gap-2 text-amber-600 dark:text-amber-400 text-sm font-semibold mb-2">
                <Star className="w-4 h-4 fill-amber-500" />
                أماكن مميزة
              </span>
              <h2 className="text-3xl sm:text-4xl font-black text-stone-900 dark:text-stone-100">
                {t('featuredPlaces')}
              </h2>
            </div>
            <Link to={createPageUrl('Explore')}>
              <motion.button whileHover={{ x: isRTL ? -4 : 4 }} className="flex items-center gap-2 text-amber-600 dark:text-amber-400 font-semibold text-sm hover:text-amber-700 dark:hover:text-amber-300 transition-colors">
                {t('allPlaces')}
                <Arrow className="w-4 h-4" />
              </motion.button>
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredPlaces.map((place, index) => (
              <PlaceCard key={place.id} place={place} index={index} />
            ))}
          </div>
        </section>
      )}

      {/* ═══════════════════════════════════ RECENTLY ADDED ═══════════════════════════════ */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="flex items-end justify-between mb-10">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="inline-flex items-center gap-2 text-blue-600 dark:text-blue-400 text-sm font-semibold">
                <TrendingUp className="w-4 h-4" />
                أحدث الإضافات
              </span>
              {fetching && (
                <span className="flex items-center gap-1.5 text-xs text-amber-600 dark:text-amber-400 bg-amber-100 dark:bg-amber-900/30 px-2.5 py-1 rounded-full font-medium">
                  <Loader2 className="w-3 h-3 animate-spin" />
                  {t('fetchingFromWikipedia')}
                </span>
              )}
            </div>
            <h2 className="text-3xl sm:text-4xl font-black text-stone-900 dark:text-stone-100">
              {t('recentlyAdded')}
            </h2>
          </div>
          <Link to={createPageUrl('Explore')}>
            <motion.button whileHover={{ x: isRTL ? -4 : 4 }} className="flex items-center gap-2 text-amber-600 dark:text-amber-400 font-semibold text-sm hover:text-amber-700 transition-colors">
              {t('allPlaces')}
              <Arrow className="w-4 h-4" />
            </motion.button>
          </Link>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-24">
            <div className="relative">
              <div className="w-16 h-16 rounded-full border-4 border-amber-200 border-t-amber-500 animate-spin" />
              <span className="absolute inset-0 flex items-center justify-center text-2xl">🏛️</span>
            </div>
          </div>
        ) : recentPlaces.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {recentPlaces.map((place, index) => (
              <PlaceCard key={place.id} place={place} index={index} />
            ))}
          </div>
        ) : (
          <div className="text-center py-24 text-stone-500 dark:text-stone-400">
            <span className="text-6xl mb-4 block">🏜️</span>
            <p className="text-lg font-medium">{t('noResults')}</p>
          </div>
        )}
      </section>

      {/* ══════════════════════════════════════ CTA BANNER ═════════════════════════════════ */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-stone-900 via-amber-950 to-stone-900 p-10 lg:p-16 text-center"
        >
          <div className="absolute inset-0 opacity-20"
            style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23f59e0b' fill-opacity='0.3'%3E%3Cpolygon points='30,2 58,55 2,55'/%3E%3C/g%3E%3C/svg%3E\")", backgroundSize: '60px' }}
          />
          <div className="relative z-10">
            <span className="text-6xl mb-4 block">🤖</span>
            <h2 className="text-3xl sm:text-4xl font-black text-white mb-4">
              {t('aiAssistant')}
            </h2>
            <p className="text-amber-200/70 mb-8 max-w-xl mx-auto text-lg">
              اسأل المساعد الذكي عن أي مكان في مصر وسيجيب بكل التفاصيل التاريخية والثقافية
            </p>
            <Link to={createPageUrl('AskAI')}>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.97 }}
                className="inline-flex items-center gap-3 px-8 py-4 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 text-white font-bold text-lg shadow-xl shadow-amber-500/30 hover:shadow-amber-500/50 transition-shadow"
              >
                <Bot className="w-6 h-6" />
                ابدأ المحادثة
                <Arrow className="w-5 h-5" />
              </motion.button>
            </Link>
          </div>
        </motion.div>
      </section>

    </div>
  );
}