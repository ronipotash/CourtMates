import React from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin, Trophy, Clock, Star, Heart, User } from "lucide-react";
import CompatibilityBadge from './CompatibilityBadge';

export default function PlayerSwipeCard({ 
  player, 
  onSwipe, 
  isRTL = true,
  showCompatibility = true 
}) {
  
  const handleDragEnd = (event, info) => {
    const swipeThreshold = 100;
    if (info.offset.x > swipeThreshold) {
      onSwipe('right', player);
    } else if (info.offset.x < -swipeThreshold) {
      onSwipe('left', player);
    }
  };

  return (
    <motion.div
      drag="x"
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.2}
      onDragEnd={handleDragEnd}
      whileDrag={{ scale: 0.95, rotate: info => info.offset.x / 10 }}
      className="relative cursor-grab active:cursor-grabbing"
    >
      <Card className="overflow-hidden shadow-2xl border-2 border-orange-200 bg-white max-w-sm mx-auto">
        {/* Player Image */}
        <div className="h-96 relative overflow-hidden">
          {player.profile_image ? (
            <img
              src={player.profile_image}
              alt={player.full_name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-orange-200 to-amber-200 flex items-center justify-center">
              <User className="w-24 h-24 text-orange-400" />
            </div>
          )}
          
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/20" />
          
          {/* Compatibility Badge */}
          {showCompatibility && (
            <div className="absolute top-4 right-4">
              <CompatibilityBadge score={player.compatibility} size="lg" />
            </div>
          )}
          
          {/* Player Name & Location */}
          <div className="absolute bottom-6 left-6 right-6 text-white">
            <h3 className="text-3xl font-bold mb-2 drop-shadow-lg">{player.full_name}</h3>
            <div className="flex items-center gap-2 text-lg">
              <MapPin className="w-5 h-5" />
              <span className="drop-shadow">{player.location_city}</span>
            </div>
          </div>
        </div>
        
        {/* Player Details */}
        <CardContent className="p-6 space-y-4">
          {/* Stats Row */}
          <div className="grid grid-cols-3 gap-4 text-center">
            <div className="bg-orange-50 p-3 rounded-lg">
              <Trophy className="w-6 h-6 mx-auto text-orange-500 mb-1" />
              <div className="text-sm text-gray-600">רמת משחק</div>
              <div className="font-bold text-lg">{player.itn_rating || 'N/A'}</div>
            </div>
            <div className="bg-blue-50 p-3 rounded-lg">
              <Clock className="w-6 h-6 mx-auto text-blue-500 mb-1" />
              <div className="text-sm text-gray-600">שנות נסיון</div>
              <div className="font-bold text-lg">{player.years_playing || '0'}</div>
            </div>
            <div className="bg-green-50 p-3 rounded-lg">
              <Star className="w-6 h-6 mx-auto text-green-500 mb-1" />
              <div className="text-sm text-gray-600">דירוג</div>
              <div className="font-bold text-lg">{player.rating_singles_tennis || '1200'}</div>
            </div>
          </div>
          
          {/* Bio */}
          {player.bio && (
            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="text-gray-700 text-sm leading-relaxed">
                {player.bio.length > 120 ? `${player.bio.slice(0, 120)}...` : player.bio}
              </p>
            </div>
          )}
          
          {/* Preferred Surfaces */}
          {player.preferred_surfaces && player.preferred_surfaces.length > 0 && (
            <div>
              <div className="text-sm text-gray-600 mb-2">משטחים מועדפים:</div>
              <div className="flex flex-wrap gap-2">
                {player.preferred_surfaces.map(surface => (
                  <Badge key={surface} variant="secondary" className="text-xs">
                    {surface}
                  </Badge>
                ))}
              </div>
            </div>
          )}
          
          {/* Playing Style & Availability */}
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-gray-600">סגנון משחק:</span>
              <div className="font-medium">{player.play_style || 'לא צוין'}</div>
            </div>
            <div>
              <span className="text-gray-600">זמינות:</span>
              <div className="font-medium">{player.availability_hours || 'גמיש'}</div>
            </div>
          </div>
        </CardContent>
        
        {/* Swipe Hints */}
        <div className="absolute top-1/2 left-4 transform -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity">
          <div className="bg-red-500 text-white p-2 rounded-full">
            ←
          </div>
        </div>
        <div className="absolute top-1/2 right-4 transform -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity">
          <div className="bg-green-500 text-white p-2 rounded-full">
            <Heart className="w-4 h-4" />
          </div>
        </div>
      </Card>
      
      {/* Drag indicator */}
      <motion.div 
        className="absolute inset-0 pointer-events-none"
        animate={{ opacity: 0 }}
        whileDrag={{ opacity: 1 }}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-red-500/20 to-green-500/20 rounded-2xl" />
      </motion.div>
    </motion.div>
  );
}