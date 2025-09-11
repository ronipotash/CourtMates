
import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { MapPin, Star, Clock, Users } from 'lucide-react';

export default function CourtCard({ court, themeColors, locale = 'he' }) {
  const t = (key) => {
    const translations = {
      book_court: { he: "הזמן מגרש", en: "Book Court" },
      per_hour: { he: "לשעה", en: "/hr" },
      rating: { he: "דירוג", en: "Rating" },
      available_now: { he: "זמין עכשיו", en: "Available Now" }
    };
    return translations[key]?.[locale] || key;
  };

  return (
    <motion.div
      className="relative w-80 rounded-2xl overflow-hidden group vintage-card"
      style={{
        background: `linear-gradient(145deg, ${themeColors.surface}, color-mix(in srgb, ${themeColors.surface} 95%, black))`,
        borderColor: themeColors.gild,
        boxShadow: `0 8px 25px ${themeColors.shadow}`
      }}
      whileHover={{ y: -8, boxShadow: `0 18px 40px ${themeColors.shadow}` }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
    >
      {/* Texture Overlay */}
      <div 
        className="absolute inset-0 opacity-4 pointer-events-none"
        style={{ backgroundImage: "url('https://www.transparenttextures.com/patterns/white-paper.png')" }} 
      />
        
      {/* Court Image - More square aspect ratio */}
      <div className="h-48 w-full relative overflow-hidden">
        <div 
          className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent z-10" 
        />
        <img 
          src={court.image_url || 'https://images.unsplash.com/photo-1601050690597-9a2b2f2269c1?q=80&w=800&auto=format&fit=crop'} 
          alt={court.name} 
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        
        {/* Price Badge - Top Left */}
        <div 
          className="absolute top-3 left-3 z-20 px-3 py-2 rounded-full text-white font-bold shadow-lg"
          style={{ 
            background: `linear-gradient(135deg, ${themeColors.accent}, color-mix(in srgb, ${themeColors.accent} 80%, black))`,
            border: `2px solid ${themeColors.gild}`
          }}
        >
          <div className="flex items-center gap-1">
            <span className="text-lg">{court.price_per_hour}</span>
            <span className="text-xs opacity-90">{t('per_hour')}</span>
          </div>
        </div>
        
        {/* Rating Badge - Top Right */}
        <div 
          className="absolute top-3 right-3 z-20 px-2 py-1 rounded-full flex items-center gap-1"
          style={{ 
            background: 'rgba(0,0,0,0.6)',
            backdropFilter: 'blur(10px)'
          }}
        >
          <Star className="w-4 h-4 text-yellow-400 fill-current" />
          <span className="text-white text-sm font-medium">{court.rating || 4.8}</span>
        </div>

        {/* Court Type Badge - Bottom Left */}
        <div 
          className="absolute bottom-3 left-3 z-20 px-3 py-1 rounded-full text-xs font-medium"
          style={{ 
            background: themeColors.surface,
            color: themeColors.text,
            border: `1px solid ${themeColors.border}`
          }}
        >
          {court.surface || 'Hard Court'}
        </div>
      </div>

      {/* Court Info */}
      <div className="p-5 relative z-20">
        <div className="space-y-3">
          {/* Court Name & Location */}
          <div>
            <h3 
              className="font-heading text-lg font-bold mb-1 group-hover:text-opacity-80 transition-all" 
              style={{ color: themeColors.heading }}
            >
              {court.name}
            </h3>
            <div className="flex items-center gap-2 text-sm" style={{ color: themeColors.text, opacity: 0.8 }}>
              <MapPin className="w-4 h-4" />
              <span>{court.city}</span>
            </div>
          </div>

          {/* Additional Info */}
          <div className="flex items-center justify-between text-xs" style={{ color: themeColors.text, opacity: 0.7 }}>
            <div className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              <span>06:00 - 23:00</span>
            </div>
            <div className="flex items-center gap-1">
              <Users className="w-3 h-3" />
              <span className="text-green-600 font-medium">{t('available_now')}</span>
            </div>
          </div>

          {/* Book Button */}
          <Link to={createPageUrl(`BookCourt?courtId=${court.id}`)} className="block">
            <motion.button 
              className="w-full mt-4 px-4 py-3 rounded-lg text-sm font-bold border-2 transition-all duration-300"
              style={{ 
                borderColor: themeColors.accent,
                color: themeColors.surface,
                background: themeColors.accent,
              }}
              whileHover={{ 
                scale: 1.05,
                boxShadow: `0 0 20px ${themeColors.accent}`
              }}
              whileTap={{ scale: 0.98 }}
            >
              {t('book_court')}
            </motion.button>
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
