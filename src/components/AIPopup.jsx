import React, { useState, useRef, useEffect } from 'react';
import { useLanguage } from './LanguageContext';
import { addPlaceFromWikipedia } from './WikipediaService';

import { Bot, X, Send, Loader2, Minimize2, Maximize2, Sparkles, Plus, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import ReactMarkdown from 'react-markdown';
import { motion, AnimatePresence } from 'framer-motion';


const SUGGESTED = {
  ar: ['ما هي واحة سيوة؟', 'أخبرني عن الصحراء البيضاء', 'أفضل الأماكن الخفية في مصر', 'تاريخ أبو سمبل'],
  en: ['What is Siwa Oasis?', 'Tell me about the White Desert', 'Best hidden places in Egypt', 'History of Abu Simbel'],
  fr: ["Qu'est-ce que l'oasis de Siwa?", 'Parlez-moi du Désert Blanc', "Les meilleurs endroits cachés d'Égypte"],
  de: ['Was ist die Siwa-Oase?', 'Erzähl mir von der Weißen Wüste', 'Beste versteckte Orte in Ägypten'],
  es: ['¿Qué es el Oasis de Siwa?', 'Háblame del Desierto Blanco', 'Mejores lugares ocultos de Egipto'],
  it: ["Cos'è l'Oasi di Siwa?", 'Parlami del Deserto Bianco', "I migliori posti nascosti in Egitto"],
};

export default function AIPopup() {
  const { t, language } = useLanguage();

  const [open, setOpen] = useState(false);
  const [minimized, setMinimized] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [addingPlace, setAddingPlace] = useState(null);

  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async (text) => {
    const msg = text || input.trim();
    if (!msg || loading) return;

    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: msg }]);
    setLoading(true);

    try {
      const langName = {
        ar: 'Arabic',
        en: 'English',
        fr: 'French',
        de: 'German',
        es: 'Spanish',
        it: 'Italian',
        zh: 'Chinese',
        ja: 'Japanese',
        tr: 'Turkish'
      }[language] || 'English';

      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: msg,
          language: langName
        }),
      });

      if (!res.ok) throw new Error('AI request failed');

      const data = await res.json();
      const response = data.reply;

      // Extract bracketed places
      const placeMatches = response.match(/\[([^\]]+)\]/g);
      const places = placeMatches
        ? placeMatches.map(m => m.slice(1, -1))
        : [];

      setMessages(prev => [
        ...prev,
        {
          role: 'assistant',
          content: response.replace(/\[([^\]]+)\]/g, '**$1**'),
          places,
        }
      ]);

    } catch (error) {
      console.error(error);
      alert(t('errorFetching') || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const handleAddPlace = async (placeName) => {
    setAddingPlace(placeName);
    const result = await addPlaceFromWikipedia(placeName);

    if (result) {
      alert(result.exists ? 'Already in database' : t('placeAdded'));
    } else {
      alert(t('errorFetching'));
    }

    setAddingPlace(null);
  };

  const suggestions = SUGGESTED[language] || SUGGESTED.en;

  return (
    <>
      {/* Floating Button */}
      <AnimatePresence>
        {!open && (
          <motion.button
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setOpen(true)}
            className="fixed bottom-6 right-6 rtl:right-auto rtl:left-6 z-50 w-14 h-14 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 shadow-xl shadow-amber-500/40 flex items-center justify-center group"
          >
            <Bot className="w-7 h-7 text-white group-hover:scale-110 transition-transform" />
            <span className="absolute -top-1 -right-1 w-4 h-4 bg-green-400 rounded-full border-2 border-white animate-pulse" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Chat Window */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="fixed bottom-6 right-6 rtl:right-auto rtl:left-6 z-50 w-[360px] max-w-[calc(100vw-2rem)]"
          >
            <div className={`bg-white dark:bg-stone-900 rounded-2xl shadow-2xl shadow-black/20 border border-amber-200 dark:border-stone-700 overflow-hidden transition-all duration-300 ${minimized ? 'h-[60px]' : 'h-[520px]'}`}>

              {/* Header */}
              <div className="flex items-center justify-between p-4 bg-gradient-to-r from-amber-500 to-amber-600 text-white">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center">
                    <Bot className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-semibold text-sm">{t('aiAssistant')}</p>
                    <p className="text-xs text-amber-100">
                      <span className="w-2 h-2 bg-green-300 rounded-full inline-block mr-1" />
                      Online
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <button onClick={() => setMinimized(!minimized)} className="p-1.5 hover:bg-white/20 rounded-lg">
                    {minimized ? <Maximize2 className="w-4 h-4" /> : <Minimize2 className="w-4 h-4" />}
                  </button>
                  <button onClick={() => setOpen(false)} className="p-1.5 hover:bg-white/20 rounded-lg">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {!minimized && (
                <>
                  {/* Messages */}
                  <div ref={scrollRef} className="h-[380px] overflow-y-auto p-4 space-y-4 bg-stone-50 dark:bg-stone-950">
                    {messages.length === 0 ? (
                      <div className="text-center py-6">
                        <div className="w-16 h-16 mx-auto mb-3 rounded-2xl bg-gradient-to-br from-amber-100 to-amber-200 dark:from-amber-900/30 dark:to-amber-800/20 flex items-center justify-center">
                          <Sparkles className="w-8 h-8 text-amber-500" />
                        </div>
                        <p className="text-sm font-medium text-stone-700 dark:text-stone-300 mb-3">
                          {t('askAboutPlace')}
                        </p>

                        <div className="space-y-2">
                          {suggestions.map((q, i) => (
                            <button
                              key={i}
                              onClick={() => handleSend(q)}
                              className="block w-full text-left text-xs px-3 py-2 rounded-xl bg-white dark:bg-stone-800 border border-amber-200 dark:border-stone-700 text-stone-600 dark:text-stone-400 hover:border-amber-400 hover:text-amber-600"
                            >
                              {q}
                            </button>
                          ))}
                        </div>
                      </div>
                    ) : (
                      messages.map((msg, i) => (
                        <div key={i} className={`flex gap-2 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                          <div className={`w-7 h-7 rounded-full flex items-center justify-center ${msg.role === 'user' ? 'bg-stone-200 dark:bg-stone-700' : 'bg-amber-500'}`}>
                            {msg.role === 'user'
                              ? <User className="w-4 h-4 text-stone-600 dark:text-stone-300" />
                              : <Bot className="w-4 h-4 text-white" />}
                          </div>

                          <div className="max-w-[80%] flex flex-col gap-1">
                            <div className={`rounded-2xl px-3 py-2 text-sm ${msg.role === 'user'
                                ? 'bg-amber-500 text-white rounded-tr-sm'
                                : 'bg-white dark:bg-stone-800 text-stone-800 dark:text-stone-200 border border-stone-100 dark:border-stone-700 rounded-tl-sm'}`}>
                              {msg.role === 'user'
                                ? <p>{msg.content}</p>
                                : <ReactMarkdown>{msg.content}</ReactMarkdown>}
                            </div>

                            {msg.places?.length > 0 && (
                              <div className="flex flex-wrap gap-1">
                                {msg.places.map((place, pi) => (
                                  <button
                                    key={pi}
                                    onClick={() => handleAddPlace(place)}
                                    disabled={addingPlace === place}
                                    className="flex items-center gap-1 text-xs px-2 py-1 rounded-full bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 hover:bg-amber-200"
                                  >
                                    {addingPlace === place
                                      ? <Loader2 className="w-3 h-3 animate-spin" />
                                      : <Plus className="w-3 h-3" />}
                                    {place}
                                  </button>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      ))
                    )}

                    {loading && (
                      <div className="flex gap-2">
                        <div className="w-7 h-7 rounded-full bg-amber-500 flex items-center justify-center">
                          <Bot className="w-4 h-4 text-white" />
                        </div>
                        <div className="bg-white dark:bg-stone-800 rounded-2xl px-4 py-3">
                          <Loader2 className="w-4 h-4 animate-spin text-amber-500" />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Input */}
                  <div className="p-3 border-t border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 flex gap-2">
                    <Input
                      value={input}
                      onChange={e => setInput(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && handleSend()}
                      placeholder={t('typeYourQuestion')}
                      disabled={loading}
                      className="flex-1 text-sm"
                    />
                    <Button
                      onClick={() => handleSend()}
                      disabled={loading || !input.trim()}
                      size="icon"
                      className="bg-amber-500 hover:bg-amber-600"
                    >
                      {loading
                        ? <Loader2 className="w-4 h-4 animate-spin" />
                        : <Send className="w-4 h-4" />}
                    </Button>
                  </div>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}