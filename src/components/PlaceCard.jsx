import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { useLanguage } from './LanguageContext';
import { MapPin, Eye, Star, ArrowUpRight } from 'lucide-react';
import { motion } from 'framer-motion';

const categoryConfig = {
  archaeological: { color: 'bg-amber-100/90 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300', emoji: '🏛️' },
  natural: { color: 'bg-emerald-100/90 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300', emoji: '🌿' },
  historical: { color: 'bg-blue-100/90 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300', emoji: '🏰' },
  religious: { color: 'bg-purple-100/90 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300', emoji: '🕌' },
  cultural: { color: 'bg-pink-100/90 text-pink-800 dark:bg-pink-900/40 dark:text-pink-300', emoji: '🎭' },
  other: { color: 'bg-stone-100/90 text-stone-700 dark:bg-stone-700/60 dark:text-stone-300', emoji: '📍' },
};

export default function PlaceCard({ place, index = 0 }) {
  const { t, getLocalizedField } = useLanguage();
  const name = getLocalizedField(place, 'name');
  const description = getLocalizedField(place, 'description');
  const config = categoryConfig[place.category] || categoryConfig.other;

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.07, duration: 0.45, ease: 'easeOut' }}
      whileHover={{ y: -6 }}
      className="group h-full"
    >
      <Link to={createPageUrl(`PlaceDetails?id=${place.id}`)} className="block h-full">
        <div className="relative bg-white dark:bg-stone-900 rounded-2xl overflow-hidden shadow-md shadow-stone-200/60 dark:shadow-black/40 hover:shadow-xl hover:shadow-amber-500/15 transition-all duration-400 border border-stone-100 dark:border-stone-800 group-hover:border-amber-200/60 dark:group-hover:border-amber-800/40 h-full flex flex-col">

          {/* Image */}
          <div className="relative h-48 overflow-hidden flex-shrink-0">
            {place.image_url ? (
              <img
                src={place.image_url}
                alt={name}
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-600 ease-out"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-amber-100 to-orange-200 dark:from-amber-900/30 dark:to-orange-900/30 flex items-center justify-center">
                <span className="text-6xl">{config.emoji}</span>
              </div>
            )}
            {/* Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

            {/* Badges */}
            <div className="absolute top-3 inset-x-3 flex items-start justify-between">
              {place.is_featured && (
                <span className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500 text-white text-xs font-bold shadow-md">
                  <Star className="w-3 h-3 fill-current" />
                  مميز
                </span>
              )}
              <span className={`ms-auto flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold backdrop-blur-sm ${config.color}`}>
                {config.emoji} {t(place.category)}
              </span>
            </div>

            {/* Arrow button */}
            <div className="absolute bottom-3 right-3 rtl:right-auto rtl:left-3 w-8 h-8 rounded-lg bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-2 group-hover:translate-y-0">
              <ArrowUpRight className="w-4 h-4 text-white" />
            </div>
          </div>

          {/* Content */}
          <div className="p-4 flex flex-col flex-1">
            <h3 className="text-base font-bold text-stone-900 dark:text-stone-100 mb-1.5 line-clamp-1 group-hover:text-amber-700 dark:group-hover:text-amber-400 transition-colors">
              {name}
            </h3>
            <p className="text-stone-500 dark:text-stone-400 text-sm line-clamp-2 mb-3 flex-1 leading-relaxed">
              {description || '—'}
            </p>

            <div className="flex items-center justify-between pt-3 border-t border-stone-100 dark:border-stone-800">
              {place.latitude && place.longitude ? (
                <span className="flex items-center gap-1 text-xs text-stone-400 dark:text-stone-500">
                  <MapPin className="w-3 h-3" />
                  {place.latitude?.toFixed(1)}, {place.longitude?.toFixed(1)}
                </span>
              ) : <span />}
              <span className="flex items-center gap-1 text-xs text-stone-400 dark:text-stone-500">
                <Eye className="w-3 h-3" />
                {(place.views_count || 0).toLocaleString()}
              </span>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}