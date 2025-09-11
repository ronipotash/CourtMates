import React from "react";
import { motion } from "framer-motion";

export default function TennisAnimation({ type = "ball" }) {
  if (type === "ball") {
    return (
      <motion.div
        className="relative w-16 h-16 mx-auto"
        animate={{ 
          y: [0, -20, 0],
          rotate: [0, 180, 360]
        }}
        transition={{ 
          duration: 2, 
          repeat: Infinity, 
          ease: "easeInOut" 
        }}
      >
        <div className="w-16 h-16 bg-gradient-to-br from-yellow-400 to-yellow-500 rounded-full shadow-lg flex items-center justify-center">
          <div className="w-12 h-12 border-2 border-white rounded-full flex items-center justify-center">
            <div className="w-1 h-8 bg-white rounded-full" />
          </div>
        </div>
      </motion.div>
    );
  }

  if (type === "racket") {
    return (
      <motion.div
        className="relative w-8 h-20 mx-auto"
        animate={{ 
          rotate: [0, 15, -15, 0],
          scale: [1, 1.1, 1]
        }}
        transition={{ 
          duration: 3, 
          repeat: Infinity, 
          ease: "easeInOut" 
        }}
      >
        {/* ידית */}
        <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-2 h-8 bg-gradient-to-b from-amber-600 to-amber-800 rounded-full" />
        
        {/* ראש המחבט */}
        <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-8 h-12 border-4 border-gray-800 rounded-full bg-gradient-to-br from-orange-100 to-orange-200">
          {/* חוטים */}
          <div className="absolute inset-1 grid grid-cols-4 gap-0.5">
            {Array.from({ length: 16 }, (_, i) => (
              <div key={i} className="w-0.5 h-full bg-gray-700 rounded-full opacity-60" />
            ))}
          </div>
        </div>
      </motion.div>
    );
  }

  return null;
}