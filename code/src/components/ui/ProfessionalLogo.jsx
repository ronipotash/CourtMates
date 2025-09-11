import React from 'react';
import { motion } from 'framer-motion';

export default function ProfessionalLogo({ size = 'md', className = '' }) {
  const sizes = {
    sm: 'w-10 h-10',
    md: 'w-12 h-12',
    lg: 'w-16 h-16',
  };

  return (
    <motion.div
      className={`relative ${sizes[size]} ${className}`}
      whileHover={{ scale: 1.05 }}
      transition={{ type: 'spring', stiffness: 300 }}
    >
      <svg viewBox="0 0 100 100" className="w-full h-full">
        {/* Shield Background */}
        <path 
          d="M 10,10 L 50,2 L 90,10 L 90,50 C 90,70 50,98 50,98 C 50,98 10,70 10,50 Z"
          fill="var(--primary)"
          stroke="var(--accent)"
          strokeWidth="3"
        />
        
        {/* Crossed Rackets */}
        <g transform="translate(50 50) scale(0.5)">
          <g transform="rotate(-30)">
            <circle cx="0" cy="-25" r="15" fill="none" stroke="var(--primary-foreground)" strokeWidth="4" />
            <line x1="0" y1="-10" x2="0" y2="40" stroke="var(--primary-foreground)" strokeWidth="4" strokeLinecap="round" />
          </g>
          <g transform="rotate(30)">
            <circle cx="0" cy="-25" r="15" fill="none" stroke="var(--primary-foreground)" strokeWidth="4" />
            <line x1="0" y1="-10" x2="0" y2="40" stroke="var(--primary-foreground)" strokeWidth="4" strokeLinecap="round" />
          </g>
        </g>

        {/* C for CourtMates */}
        <text 
          x="50" 
          y="58" 
          fontFamily="serif" 
          fontSize="36" 
          fill="var(--accent)" 
          textAnchor="middle"
          fontWeight="bold"
        >
          C
        </text>
      </svg>
    </motion.div>
  );
}