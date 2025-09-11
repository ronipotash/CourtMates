import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Star, Trophy, Target } from 'lucide-react';

export default function PlayerCard({ user, rackets = [] }) {
  const cardRef = useRef(null);
  const [rotateX, setRotateX] = useState(0);
  const [rotateY, setRotateY] = useState(0);

  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    
    const card = cardRef.current;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    
    const rotateXValue = (y - centerY) / 10;
    const rotateYValue = (centerX - x) / 10;
    
    setRotateX(rotateXValue);
    setRotateY(rotateYValue);
  };

  const handleMouseLeave = () => {
    setRotateX(0);
    setRotateY(0);
  };

  const primaryRacket = rackets.find(r => r.role === 'primary') || rackets[0];

  return (
    <div className="w-full max-w-sm mx-auto perspective-1000">
      <motion.div
        ref={cardRef}
        className="relative w-full h-96 cursor-pointer"
        style={{
          transformStyle: 'preserve-3d',
        }}
        animate={{
          rotateX: rotateX,
          rotateY: rotateY,
        }}
        transition={{
          type: 'spring',
          stiffness: 200,
          damping: 20,
        }}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      >
        {/* Card Front */}
        <div className="absolute inset-0 w-full h-full rounded-2xl bg-gradient-to-br from-orange-500 via-amber-500 to-yellow-500 shadow-2xl transform-gpu">
          {/* Gloss effect */}
          <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-white/30 via-transparent to-transparent pointer-events-none" />
          
          {/* Content */}
          <div className="relative h-full p-8 flex flex-col justify-between text-white">
            {/* Top section */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="text-2xl font-bold">CourtMates</div>
                <div className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
                  🎾
                </div>
              </div>
              
              <div className="space-y-2">
                <h2 className="text-3xl font-bold leading-tight">{user?.full_name || 'Player Name'}</h2>
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1">
                    <Star className="w-5 h-5 fill-current" />
                    <span className="text-lg font-semibold">ITN {user?.itn_rating || 'N/A'}</span>
                  </div>
                  <div className="text-white/80">•</div>
                  <span className="text-white/90">{user?.location_city || 'Location'}</span>
                </div>
              </div>
            </div>

            {/* Center section */}
            <div className="flex-1 flex items-center justify-center">
              <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-white/30 shadow-xl">
                <img 
                  src={user?.profile_image || 'https://via.placeholder.com/150/CCCCCC/666666?text=PROFILE'} 
                  alt={user?.full_name}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            {/* Bottom section */}
            <div className="space-y-3">
              <div className="flex justify-between items-center text-sm">
                <div className="flex items-center gap-1">
                  <Trophy className="w-4 h-4" />
                  <span>Rating: {user?.rating_singles || 1200}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Target className="w-4 h-4" />
                  <span>{user?.play_style || 'All Court'}</span>
                </div>
              </div>
              
              {primaryRacket && (
                <div className="text-center text-sm opacity-90">
                  🎾 {primaryRacket.brand} {primaryRacket.model}
                </div>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}