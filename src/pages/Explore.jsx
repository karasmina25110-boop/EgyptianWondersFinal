import React, { useState, useEffect } from 'react';
import { dbService } from '@/api/dbService';

import { useLanguage } from '@/components/LanguageContext';
import PlaceCard from '@/components/PlaceCard';
import { 
  Filter, Loader2, Grid3X3, List, Star, Clock, Eye 
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { motion } from 'framer-motion';

const categories = ['all', 'archaeological', 'natural', 'historical', 'religious', 'cultural', 'other'];

export default function Explore() {
  const { t } = useLanguage();
  const [places, setPlaces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('all');
  const [sortBy, setSortBy] = useState('-created_date');
  const [viewMode, setViewMode] = useState('grid');

  useEffect(() => {
    const loadPlaces = async () => {
      setLoading(true);
      let data;
      if (category === 'all') {
        data = await dbService.entities.Place.list(sortBy, 50);
      } else {
        data = await dbService.entities.Place.filter({ category }, sortBy, 50);
      }
      setPlaces(data);
      setLoading(false);
    };
    loadPlaces();
  }, [category, sortBy]);

  const sortOptions = [
    { value: '-created_date', label: t('recentlyAdded'), icon: Clock },
    { value: '-views_count', label: t('views'), icon: Eye },
    { value: '-is_featured', label: t('featured'), icon: Star },
  ];

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-stone-800 dark:text-stone-100 mb-2">
          🏛️ {t('explore')}
        </h1>
        <p className="text-stone-600 dark:text-stone-400">
          {t('discoverEgypt')}
        </p>
      </div>

      {/* Filters Bar */}
      <div className="bg-white/80 dark:bg-stone-800/80 backdrop-blur-sm rounded-2xl p-4 mb-8 border border-amber-100 dark:border-stone-700 shadow-lg shadow-amber-900/5">
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          {/* Category Pills */}
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <Button
                key={cat}
                variant={category === cat ? 'default' : 'outline'}
                size="sm"
                onClick={() => setCategory(cat)}
                className={`rounded-full transition-all duration-300 ${
                  category === cat
                    ? 'bg-amber-500 hover:bg-amber-600 text-white border-amber-500'
                    : 'border-amber-200 dark:border-stone-600 hover:border-amber-400 dark:hover:border-amber-600'
                }`}
              >
                {cat === 'all' ? t('allPlaces') : t(cat)}
              </Button>
            ))}
          </div>

          {/* Sort & View Controls */}
          <div className="flex items-center gap-3">
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-40 bg-white dark:bg-stone-800 border-amber-200 dark:border-stone-600">
                <Filter className="w-4 h-4 ml-2 rtl:mr-2 rtl:ml-0" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {sortOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    <span className="flex items-center gap-2">
                      <option.icon className="w-4 h-4" />
                      {option.label}
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <div className="flex bg-amber-100 dark:bg-stone-700 rounded-lg p-1">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setViewMode('grid')}
                className={`rounded-md ${viewMode === 'grid' ? 'bg-white dark:bg-stone-600 shadow-sm' : ''}`}
              >
                <Grid3X3 className="w-4 h-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setViewMode('list')}
                className={`rounded-md ${viewMode === 'list' ? 'bg-white dark:bg-stone-600 shadow-sm' : ''}`}
              >
                <List className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Results Count */}
      <div className="mb-6">
        <Badge variant="secondary" className="bg-amber-100 dark:bg-amber-900/30 text-amber-800 dark:text-amber-400">
          {places.length} {t('places')}
        </Badge>
      </div>

      {/* Places Grid/List */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-10 h-10 text-amber-500 animate-spin" />
        </div>
      ) : places.length > 0 ? (
        <div className={
          viewMode === 'grid'
            ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6'
            : 'space-y-4'
        }>
          {places.map((place, index) => (
            <PlaceCard key={place.id} place={place} index={index} />
          ))}
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-20"
        >
          <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center">
            <span className="text-4xl">🏜️</span>
          </div>
          <h3 className="text-xl font-semibold text-stone-800 dark:text-stone-200 mb-2">
            {t('noResults')}
          </h3>
          <p className="text-stone-600 dark:text-stone-400">
            {t('searchWikipedia')}
          </p>
        </motion.div>
      )}
    </div>
  );
}