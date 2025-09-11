import React from 'react';
import { Badge } from "@/components/ui/badge";
import { Sparkles, Heart, ThumbsUp, Star } from "lucide-react";

export default function CompatibilityBadge({ score, size = "default" }) {
  const getCompatibilityConfig = (score) => {
    if (score >= 90) return { 
      icon: Sparkles, 
      color: 'bg-gradient-to-r from-purple-500 to-pink-500', 
      label: 'התאמה מושלמת!',
      glow: 'shadow-lg shadow-purple-500/25'
    };
    if (score >= 80) return { 
      icon: Heart, 
      color: 'bg-gradient-to-r from-green-500 to-emerald-500', 
      label: 'התאמה מעולה!',
      glow: 'shadow-lg shadow-green-500/25'
    };
    if (score >= 65) return { 
      icon: ThumbsUp, 
      color: 'bg-gradient-to-r from-blue-500 to-cyan-500', 
      label: 'התאמה טובה',
      glow: 'shadow-lg shadow-blue-500/25'
    };
    if (score >= 50) return { 
      icon: Star, 
      color: 'bg-gradient-to-r from-yellow-500 to-orange-500', 
      label: 'התאמה פוטנציאלית',
      glow: 'shadow-lg shadow-yellow-500/25'
    };
    return { 
      icon: Star, 
      color: 'bg-gradient-to-r from-gray-400 to-gray-500', 
      label: 'התאמה בסיסית',
      glow: 'shadow-sm'
    };
  };

  const config = getCompatibilityConfig(score);
  const Icon = config.icon;
  
  const sizeClasses = {
    sm: "text-xs px-2 py-1",
    default: "text-sm px-3 py-2", 
    lg: "text-base px-4 py-3"
  };

  return (
    <Badge 
      className={`${config.color} ${config.glow} ${sizeClasses[size]} text-white border-0 font-bold flex items-center gap-2`}
    >
      <Icon className={`${size === 'lg' ? 'w-5 h-5' : size === 'sm' ? 'w-3 h-3' : 'w-4 h-4'}`} />
      <span>{score}%</span>
    </Badge>
  );
}