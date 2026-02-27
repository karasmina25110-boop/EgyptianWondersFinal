import React from 'react';
import { LanguageProvider } from './components/LanguageContext';
import Header from './components/Header';
import SandParticles from './components/SandParticles';
import AnnouncementBanner from './components/AnnouncementBanner';
import AIPopup from './components/AIPopup';

export default function Layout({ children }) {
  return (
    <LanguageProvider>
      <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-50 dark:from-stone-950 dark:via-stone-900 dark:to-stone-950 text-stone-900 dark:text-stone-100 transition-colors duration-500">
        {/* Sand Particles Effect */}
        <SandParticles />
        
        {/* Decorative Elements */}
        <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
          {/* Radial glow top */}
          <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[800px] h-[400px] rounded-full bg-amber-400/10 dark:bg-amber-600/5 blur-3xl" />
          {/* Bottom glow */}
          <div className="absolute -bottom-20 left-1/2 -translate-x-1/2 w-[600px] h-[300px] rounded-full bg-amber-300/10 dark:bg-amber-700/5 blur-3xl" />
          {/* Side accents */}
          <div className="absolute top-1/3 -left-20 w-40 h-[400px] bg-amber-400/5 blur-2xl rounded-full" />
          <div className="absolute top-1/3 -right-20 w-40 h-[400px] bg-orange-400/5 blur-2xl rounded-full" />

          {/* Decorative pyramids */}
          <div className="absolute bottom-0 left-0 right-0 h-24 opacity-5 dark:opacity-[0.07]">
            <svg viewBox="0 0 1200 120" preserveAspectRatio="none" className="w-full h-full fill-amber-900 dark:fill-amber-400">
              <polygon points="0,120 100,40 200,120" />
              <polygon points="150,120 300,20 450,120" />
              <polygon points="400,120 550,50 700,120" />
              <polygon points="650,120 800,30 950,120" />
              <polygon points="900,120 1050,45 1200,120" />
            </svg>
          </div>
          {/* Grid pattern */}
          <div className="absolute inset-0 opacity-[0.015] dark:opacity-[0.03]"
            style={{backgroundImage: 'linear-gradient(#92400e 1px, transparent 1px), linear-gradient(to right, #92400e 1px, transparent 1px)', backgroundSize: '60px 60px'}}
          />
        </div>

        {/* Header */}
        <Header />

        {/* Main Content */}
        <main className="relative z-10 pt-16 lg:pt-20">
          {children}
        </main>

        {/* Announcement Banner */}
        <AnnouncementBanner />

        {/* AI Floating Popup */}
        <AIPopup />

        {/* Footer */}
        <footer className="relative z-10 mt-auto py-8 border-t border-amber-200/50 dark:border-stone-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <p className="text-stone-600 dark:text-stone-400 text-sm">
              © 2024 عجائب مصر - Wonders of Egypt
            </p>
          </div>
        </footer>
      </div>
    </LanguageProvider>
  );
}