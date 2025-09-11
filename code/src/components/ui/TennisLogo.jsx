import React from 'react';
import { motion } from 'framer-motion';

export default function TennisLogo({ size = 'md', className = '' }) {
  const sizes = {
    sm: 'w-8 h-8',
    md: 'w-12 h-12',
    lg: 'w-16 h-16',
    xl: 'w-24 h-24'
  };

  return (
    <motion.div
      className={`relative ${sizes[size]} ${className}`}
      whileHover={{ rotate: 10 }}
      transition={{ type: 'spring', stiffness: 300 }}
    >
      <svg viewBox="0 0 100 100" className="w-full h-full">
        {/* Tennis Ball */}
        <circle 
          cx="50" 
          cy="50" 
          r="45" 
          fill="#CCFF00" 
          stroke="#000" 
          strokeWidth="2"
        />
        
        {/* Tennis Ball Curves */}
        <path 
          d="M 20,50 Q 50,20 80,50 Q 50,80 20,50" 
          fill="none" 
          stroke="#000" 
          strokeWidth="2"
        />
        <path 
          d="M 80,50 Q 50,20 20,50 Q 50,80 80,50" 
          fill="none" 
          stroke="#000" 
          strokeWidth="2"
        />
      </svg>
    </motion.div>
  );
}