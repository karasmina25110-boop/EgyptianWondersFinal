import React, { useState, useRef, useEffect } from 'react';
import { dbService } from '@/api/dbService';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';

import { useLanguage } from '@/components/LanguageContext';
import { addPlaceFromWikipedia } from '@/components/WikipediaService';
import { 
  Bot, Send, Loader2, MapPin, Sparkles, User, 
  Plus, ExternalLink, RefreshCw 
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import ReactMarkdown from 'react-markdown';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';

export default function AskAI() {
  const { t, language } = useLanguage();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [addingPlace, setAddingPlace] = useState(null);
  const scrollRef = useRef(null);

  const suggestedQuestions = {
    ar: [
      'ما هي واحة سيوة؟',
      'أخبرني عن الصحراء البيضاء',
      'ما هي أفضل الأماكن الخفية في مصر؟',
      'تاريخ معبد أبو سمبل',
      'أين يمكنني رؤية الحياة البرية في مصر؟',
    ],
    en: [
      'What is Siwa Oasis?',
      'Tell me about the White Desert',
      'What are the best hidden places in Egypt?',
      'History of Abu Simbel Temple',
      'Where can I see wildlife in Egypt?',
    ],
    fr: [
      'Qu\'est-ce que l\'oasis de Siwa?',
      'Parlez-moi du Désert Blanc',
      'Quels sont les meilleurs endroits cachés en Égypte?',
      'Histoire du temple d\'Abou Simbel',
      'Où puis-je voir la faune en Égypte?',
    ],
  };

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setLoading(true);

    const response = await dbService.integrations.invokeAI(`You are an expert guide about Egypt's places, history, and culture. Answer the following question about Egypt. If the user asks about a specific place, provide detailed information. Always be informative and engaging.

User's question: ${userMessage}

Respond in ${language === 'ar' ? 'Arabic' : language === 'fr' ? 'French' : 'English'}.

Also, if you mention any specific place in Egypt, include its name in English in brackets like [Place Name] so we can add it to our database.`, { addContextFromInternet: true });

    // Extract place names from response
    const placeMatches = response.match(/\[([^\]]+)\]/g);
    const places = placeMatches ? placeMatches.map(m => m.slice(1, -1)) : [];

    setMessages(prev => [...prev, { 
      role: 'assistant', 
      content: response.replace(/\[([^\]]+)\]/g, '**$1**'),
      places 
    }]);
    setLoading(false);
  };

  const handleAddPlace = async (placeName) => {
    setAddingPlace(placeName);
    const result = await addPlaceFromWikipedia(placeName);
    if (result) {
      if (result.exists) {
        toast.info(t('placeAdded'));
      } else {
        toast.success(t('placeAdded'));
      }
    } else {
      toast.error(t('errorFetching'));
    }
    setAddingPlace(null);
  };

  const handleSuggestion = (question) => {
    setInput(question);
  };

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="w-20 h-20 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center shadow-lg shadow-amber-500/30">
          <Bot className="w-10 h-10 text-white" />
        </div>
        <h1 className="text-3xl font-bold text-stone-800 dark:text-stone-100 mb-2">
          🤖 {t('aiAssistant')}
        </h1>
        <p className="text-stone-600 dark:text-stone-400">
          {t('askAboutPlace')}
        </p>
      </div>

      {/* Chat Container */}
      <div className="bg-white dark:bg-stone-800 rounded-2xl shadow-xl border border-amber-100 dark:border-stone-700 overflow-hidden">
        {/* Messages */}
        <ScrollArea className="h-[50vh] p-6" ref={scrollRef}>
          <AnimatePresence>
            {messages.length === 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-10"
              >
                <Sparkles className="w-12 h-12 mx-auto mb-4 text-amber-400" />
                <h3 className="text-lg font-semibold text-stone-800 dark:text-stone-200 mb-4">
                  {t('askQuestion')}
                </h3>
                <div className="flex flex-wrap justify-center gap-2">
                  {suggestedQuestions[language]?.map((q, i) => (
                    <Button
                      key={i}
                      variant="outline"
                      size="sm"
                      onClick={() => handleSuggestion(q)}
                      className="rounded-full border-amber-200 dark:border-stone-600 hover:bg-amber-50 dark:hover:bg-stone-700"
                    >
                      {q}
                    </Button>
                  ))}
                </div>
              </motion.div>
            ) : (
              <div className="space-y-6">
                {messages.map((message, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex gap-3 ${message.role === 'user' ? 'flex-row-reverse' : ''}`}
                  >
                    {/* Avatar */}
                    <div className={`flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center ${
                      message.role === 'user' 
                        ? 'bg-stone-200 dark:bg-stone-700' 
                        : 'bg-gradient-to-br from-amber-400 to-amber-600'
                    }`}>
                      {message.role === 'user' ? (
                        <User className="w-5 h-5 text-stone-600 dark:text-stone-300" />
                      ) : (
                        <Bot className="w-5 h-5 text-white" />
                      )}
                    </div>

                    {/* Message Content */}
                    <div className={`flex-1 max-w-[80%] ${message.role === 'user' ? 'text-right' : ''}`}>
                      <div className={`inline-block rounded-2xl px-4 py-3 ${
                        message.role === 'user'
                          ? 'bg-amber-500 text-white'
                          : 'bg-stone-100 dark:bg-stone-700 text-stone-800 dark:text-stone-200'
                      }`}>
                        {message.role === 'user' ? (
                          <p>{message.content}</p>
                        ) : (
                          <div className="prose prose-sm dark:prose-invert max-w-none">
                            <ReactMarkdown>{message.content}</ReactMarkdown>
                          </div>
                        )}
                      </div>

                      {/* Place Suggestions */}
                      {message.places && message.places.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-2">
                          {message.places.map((place, i) => (
                            <Button
                              key={i}
                              size="sm"
                              variant="outline"
                              disabled={addingPlace === place}
                              onClick={() => handleAddPlace(place)}
                              className="rounded-full border-amber-300 dark:border-stone-600 text-sm"
                            >
                              {addingPlace === place ? (
                                <Loader2 className="w-3 h-3 animate-spin ml-1" />
                              ) : (
                                <Plus className="w-3 h-3 ml-1" />
                              )}
                              {place}
                            </Button>
                          ))}
                        </div>
                      )}
                    </div>
                  </motion.div>
                ))}

                {/* Loading indicator */}
                {loading && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex gap-3"
                  >
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center">
                      <Bot className="w-5 h-5 text-white" />
                    </div>
                    <div className="bg-stone-100 dark:bg-stone-700 rounded-2xl px-4 py-3">
                      <div className="flex items-center gap-2 text-stone-500 dark:text-stone-400">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>{t('loading')}</span>
                      </div>
                    </div>
                  </motion.div>
                )}
              </div>
            )}
          </AnimatePresence>
        </ScrollArea>

        {/* Input */}
        <div className="p-4 border-t border-amber-100 dark:border-stone-700 bg-stone-50 dark:bg-stone-900">
          <div className="flex gap-3">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder={t('typeYourQuestion')}
              disabled={loading}
              className="flex-1 bg-white dark:bg-stone-800 border-amber-200 dark:border-stone-600 rounded-xl"
            />
            <Button
              onClick={handleSend}
              disabled={loading || !input.trim()}
              className="bg-amber-500 hover:bg-amber-600 rounded-xl px-6"
            >
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <Send className="w-5 h-5" />
              )}
            </Button>
          </div>
        </div>
      </div>

      {/* Clear Chat */}
      {messages.length > 0 && (
        <div className="text-center mt-4">
          <Button
            variant="ghost"
            onClick={() => setMessages([])}
            className="text-stone-500 dark:text-stone-400 hover:text-stone-700"
          >
            <RefreshCw className="w-4 h-4 ml-2 rtl:mr-2 rtl:ml-0" />
            {t('cancel')}
          </Button>
        </div>
      )}
    </div>
  );
}