import React from "react";
import { motion } from "framer-motion";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { Trophy } from "lucide-react";

export default function SkillSelector({ value, onChange, t }) {
  const getSkillLabel = (rating) => {
    if (rating < 1000) return { label: t('beginner'), color: 'bg-blue-100 text-blue-800' };
    if (rating < 1400) return { label: t('intermediate'), color: 'bg-green-100 text-green-800' };
    if (rating < 1800) return { label: t('advanced'), color: 'bg-orange-100 text-orange-800' };
    return { label: t('pro'), color: 'bg-red-100 text-red-800' };
  };

  const skill = getSkillLabel(value);

  return (
    <div className="space-y-6">
      <div className="text-center">
        <motion.div
          animate={{ 
            scale: [1, 1.1, 1],
            rotate: [0, 5, -5, 0]
          }}
          transition={{ 
            duration: 2, 
            repeat: Infinity, 
            ease: "easeInOut" 
          }}
          className="w-16 h-16 bg-gradient-to-br from-yellow-400 to-amber-500 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg"
        >
          <Trophy className="w-8 h-8 text-white" />
        </motion.div>
        
        <Badge className={`${skill.color} text-lg px-4 py-2`}>
          {skill.label}
        </Badge>
        <p className="text-2xl font-bold text-gray-900 mt-2">דירוג: {value}</p>
      </div>

      <div className="space-y-4">
        <div className="grid grid-cols-4 gap-2 text-center text-xs text-gray-500">
          <span>מתחיל<br />800-1000</span>
          <span>בינוני<br />1000-1400</span>
          <span>מתקדם<br />1400-1800</span>
          <span>מקצועי<br />1800+</span>
        </div>
        
        <div className="px-4">
          <Slider
            value={[value]}
            onValueChange={(newValue) => onChange(newValue[0])}
            min={800}
            max={2000}
            step={50}
            className="w-full"
          />
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="bg-orange-50 rounded-lg p-4 text-center"
      >
        <p className="text-sm text-orange-800">
          💡 הדירוג יתעדכן אוטומטיט לפי התוצאות שלך
        </p>
      </motion.div>
    </div>
  );
}