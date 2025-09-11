import React from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";

export default function SurfaceSelector({ selectedSurfaces, onToggle, t }) {
  const surfaces = [
    { key: 'hard', icon: '🏟️', color: 'from-gray-400 to-gray-600' },
    { key: 'clay', icon: '🧱', color: 'from-orange-400 to-red-500' },
    { key: 'grass', icon: '🌱', color: 'from-green-400 to-green-600' },
    { key: 'indoor', icon: '🏢', color: 'from-blue-400 to-blue-600' }
  ];

  return (
    <div className="grid grid-cols-2 gap-4">
      {surfaces.map((surface, index) => {
        const isSelected = selectedSurfaces?.includes(surface.key);
        
        return (
          <motion.div
            key={surface.key}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Button
              variant={isSelected ? 'default' : 'outline'}
              onClick={() => onToggle(surface.key)}
              className={`h-24 w-full ${
                isSelected 
                  ? `bg-gradient-to-br ${surface.color} text-white shadow-lg` 
                  : 'hover:shadow-md'
              }`}
            >
              <div className="text-center">
                <div className="text-2xl mb-2">{surface.icon}</div>
                <span className="font-medium">{t(surface.key)}</span>
              </div>
            </Button>
          </motion.div>
        );
      })}
    </div>
  );
}