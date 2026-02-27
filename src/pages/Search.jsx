import React, { useState, useEffect } from 'react';
import { dbService } from '@/api/dbService';

import { useLanguage } from '@/components/LanguageContext';
import PlaceCard from '@/components/PlaceCard';
import { searchWikipedia, addPlaceFromWikipedia } from '@/components/WikipediaService';
import { 
  Search as SearchIcon, Loader2, Plus, Check, Globe, Database 
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';

export default function Search() {
  const { t } = useLanguage();
  const [query, setQuery] = useState('');
  const [localResults, setLocalResults] = useState([]);
  const [wikiResults, setWikiResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [addingPlace, setAddingPlace] = useState(null);
  const [addedPlaces, setAddedPlaces] = useState([]);
  const [activeTab, setActiveTab] = useState('local');

  const handleSearch = async () => {
    if (!query.trim()) return;
    setSearching(true);
    setLocalResults([]);
    setWikiResults([]);

    // Search local database
    const allPlaces = await dbService.entities.Place.list('-views_count', 200);
    const searchTerm = query.toLowerCase();
    const filtered = allPlaces.filter(place =>
      place.name_ar?.toLowerCase().includes(searchTerm) ||
      place.name_en?.toLowerCase().includes(searchTerm) ||
      place.name_fr?.toLowerCase().includes(searchTerm) ||
      place.description_ar?.toLowerCase().includes(searchTerm) ||
      place.description_en?.toLowerCase().includes(searchTerm)
    );
    setLocalResults(filtered);

    // Search Wikipedia - using direct URL fetch approach
    try {
      const wikiUrl = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(query + ' Egypt')}&format=json&origin=*&srlimit=10&srprop=snippet`;
      const res = await fetch(wikiUrl);
      const data = await res.json();
      setWikiResults(data.query?.search || []);
    } catch {
      setWikiResults([]);
    }

    setSearching(false);
  };

  const handleAddFromWikipedia = async (title) => {
    setAddingPlace(title);
    const result = await addPlaceFromWikipedia(title);
    
    if (result) {
      if (result.exists) {
        toast.info(t('placeAdded'));
      } else {
        toast.success(t('placeAdded'));
        setAddedPlaces([...addedPlaces, title]);
        // Refresh local results
        handleSearch();
      }
    } else {
      toast.error(t('errorFetching'));
    }
    setAddingPlace(null);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="text-center mb-10">
        <h1 className="text-4xl font-bold text-stone-800 dark:text-stone-100 mb-4">
          🔍 {t('search')}
        </h1>
        <p className="text-stone-600 dark:text-stone-400 max-w-2xl mx-auto">
          {t('searchWikipedia')}
        </p>
      </div>

      {/* Search Bar */}
      <div className="bg-white dark:bg-stone-800 rounded-2xl p-4 shadow-lg border border-amber-100 dark:border-stone-700 mb-8">
        <div className="flex gap-3">
          <div className="relative flex-1">
            <SearchIcon className="absolute left-4 rtl:left-auto rtl:right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-stone-400" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={t('searchPlaceholder')}
              className="w-full pl-12 rtl:pr-12 rtl:pl-4 py-6 text-lg bg-stone-50 dark:bg-stone-900 border-amber-200 dark:border-stone-600 rounded-xl"
            />
          </div>
          <Button
            onClick={handleSearch}
            disabled={searching || !query.trim()}
            className="bg-amber-500 hover:bg-amber-600 px-8 rounded-xl"
          >
            {searching ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <>
                <SearchIcon className="w-5 h-5 ml-2 rtl:mr-2 rtl:ml-0" />
                {t('search')}
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Results Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="bg-amber-100 dark:bg-stone-800 mb-6">
          <TabsTrigger 
            value="local" 
            className="data-[state=active]:bg-amber-500 data-[state=active]:text-white"
          >
            <Database className="w-4 h-4 ml-2 rtl:mr-2 rtl:ml-0" />
            {t('places')}
            {localResults.length > 0 && (
              <Badge className="mr-2 rtl:ml-2 rtl:mr-0 bg-amber-600">{localResults.length}</Badge>
            )}
          </TabsTrigger>
          <TabsTrigger 
            value="wikipedia"
            className="data-[state=active]:bg-amber-500 data-[state=active]:text-white"
          >
            <Globe className="w-4 h-4 ml-2 rtl:mr-2 rtl:ml-0" />
            Wikipedia
            {wikiResults.length > 0 && (
              <Badge className="mr-2 rtl:ml-2 rtl:mr-0 bg-amber-600">{wikiResults.length}</Badge>
            )}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="local">
          <AnimatePresence mode="wait">
            {localResults.length > 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
              >
                {localResults.map((place, index) => (
                  <PlaceCard key={place.id} place={place} index={index} />
                ))}
              </motion.div>
            ) : query && !searching ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-16"
              >
                <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center">
                  <span className="text-3xl">🏜️</span>
                </div>
                <p className="text-stone-500 dark:text-stone-400">
                  {t('noResults')}
                </p>
                <p className="text-sm text-stone-400 dark:text-stone-500 mt-2">
                  {t('searchWikipedia')}
                </p>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </TabsContent>

        <TabsContent value="wikipedia">
          <AnimatePresence mode="wait">
            {wikiResults.length > 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-4"
              >
                {wikiResults.map((result, index) => {
                  const isAdded = addedPlaces.includes(result.title);
                  const isAdding = addingPlace === result.title;

                  return (
                    <motion.div
                      key={result.pageid}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="bg-white dark:bg-stone-800 rounded-xl p-5 border border-amber-100 dark:border-stone-700 shadow-sm hover:shadow-md transition-all"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <h3 className="text-lg font-semibold text-stone-800 dark:text-stone-100 mb-2">
                            {result.title}
                          </h3>
                          <p 
                            className="text-sm text-stone-600 dark:text-stone-400 line-clamp-2"
                            dangerouslySetInnerHTML={{ __html: result.snippet }}
                          />
                        </div>
                        <Button
                          onClick={() => handleAddFromWikipedia(result.title)}
                          disabled={isAdding || isAdded}
                          variant={isAdded ? 'secondary' : 'default'}
                          className={isAdded ? 'bg-green-100 dark:bg-green-900/30 text-green-700' : 'bg-amber-500 hover:bg-amber-600'}
                        >
                          {isAdding ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : isAdded ? (
                            <>
                              <Check className="w-4 h-4 ml-1" />
                              {t('placeAdded')}
                            </>
                          ) : (
                            <>
                              <Plus className="w-4 h-4 ml-1" />
                              {t('addFromWikipedia')}
                            </>
                          )}
                        </Button>
                      </div>
                    </motion.div>
                  );
                })}
              </motion.div>
            ) : query && !searching ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-16"
              >
                <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center">
                  <Globe className="w-8 h-8 text-amber-600" />
                </div>
                <p className="text-stone-500 dark:text-stone-400">
                  {t('noResults')}
                </p>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </TabsContent>
      </Tabs>
    </div>
  );
}