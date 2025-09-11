
import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { MapPin, Star, User } from 'lucide-react';

export default function PlayerCard({ player, themeColors, locale = 'he' }) {
  const t = (key) => {
    const translations = {
      view_profile: { he: "צפה בפרופיל", en: "View Profile" },
      right_handed: { he: "ימני", en: "Right Handed" },
      left_handed: { he: "שמאלי", en: "Left Handed" },
      level: { he: "רמה", en: "Level" }
    };
    return translations[key]?.[locale] || key;
  };

  return (
    <motion.div
      className="relative w-72 rounded-2xl overflow-hidden group vintage-card"
      style={{
        background: `linear-gradient(145deg, ${themeColors.surface}, color-mix(in srgb, ${themeColors.surface} 90%, black))`,
        borderColor: themeColors.gild,
        boxShadow: `0 10px 30px ${themeColors.shadow}`
      }}
      whileHover={{ y: -8, boxShadow: `0 20px 45px ${themeColors.shadow}` }}
      transition={{ type: 'spring', stiffness: 250, damping: 20 }}
    >
      {/* Texture Overlay */}
      <div 
        className="absolute inset-0 opacity-5 pointer-events-none"
        style={{ backgroundImage: "url('https://www.transparenttextures.com/patterns/white-paper.png')" }} 
      />

      <div className="h-40 w-full relative">
        <div 
          className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/10 to-transparent z-10" 
        />
        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-300 to-gray-400">
           <User className="w-16 h-16 text-gray-500" />
        </div>
      </div>
      
      <div className="p-5 relative z-20 bg-transparent">
        <div className="flex justify-between items-start mb-2">
            <h3 className="font-heading text-xl font-bold" style={{ color: themeColors.heading }}>
              {player.name}
            </h3>
            <div className="flex items-center gap-1 mt-1">
              <Star className="w-4 h-4" style={{ color: themeColors.gild }} />
              <span className="font-bold text-sm" style={{ color: themeColors.text }}>{player.rating}</span>
            </div>
        </div>

        <div className="flex items-center gap-2 text-sm mb-4" style={{ color: themeColors.text, opacity: 0.8 }}>
          <MapPin className="w-4 h-4" />
          <span>{player.location}</span>
          <span className="opacity-50">•</span>
          <span>{player.handed === 'Right' ? t('right_handed') : t('left_handed')}</span>
        </div>

        <Link to={createPageUrl(`Profile?id=${player.id}`)}>
            <motion.button 
                className="w-full px-4 py-2 rounded-lg text-sm font-bold border-2 transition-all duration-300"
                style={{ 
                    borderColor: themeColors.gild,
                    color: themeColors.text,
                    background: 'transparent',
                }}
                whileHover={{ 
                  backgroundColor: themeColors.gild, 
                  color: themeColors.surface,
                  boxShadow: `0 0 15px ${themeColors.gild}`
                }}
                whileTap={{ scale: 0.95 }}
            >
                {t('view_profile')}
            </motion.button>
        </Link>
      </div>
    </motion.div>
  );
}
