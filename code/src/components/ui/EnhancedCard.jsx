import React from 'react';
import { motion } from 'framer-motion';
import { Card as BaseCard } from '@/components/ui/card';

export default function EnhancedCard({ 
  children, 
  className = "", 
  hover = true,
  glassEffect = true,
  ...props 
}) {
  const baseClass = glassEffect 
    ? "glass-card border border-white/20" 
    : "bg-white border border-gray-200";
    
  const motionProps = hover 
    ? {
        whileHover: { 
          scale: 1.02,
          y: -2,
          boxShadow: "0 20px 40px rgba(0,0,0,0.1)"
        },
        transition: { type: "spring", stiffness: 300, damping: 20 }
      }
    : {};

  return (
    <motion.div {...motionProps}>
      <BaseCard 
        className={`${baseClass} ${className} transition-all duration-300`}
        {...props}
      >
        {children}
      </BaseCard>
    </motion.div>
  );
}