import React from "react";
import { motion } from "framer-motion";
import { Check } from "lucide-react";

export default function StepIndicator({ currentStep, totalSteps, completedSteps }) {
  return (
    <div className="flex items-center justify-center gap-4 mb-8">
      {Array.from({ length: totalSteps }, (_, i) => i + 1).map(step => {
        const isActive = step === currentStep;
        const isCompleted = completedSteps.includes(step);
        
        return (
          <div key={step} className="flex items-center">
            <motion.div
              initial={{ scale: 0.8 }}
              animate={{ 
                scale: isActive ? 1.2 : 1,
                backgroundColor: isCompleted ? '#10B981' : isActive ? '#F97316' : '#E5E7EB'
              }}
              transition={{ duration: 0.3 }}
              className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold shadow-lg"
            >
              {isCompleted ? (
                <Check className="w-5 h-5" />
              ) : (
                <span>{step}</span>
              )}
            </motion.div>
            
            {step < totalSteps && (
              <motion.div
                initial={{ width: 0 }}
                animate={{ 
                  width: isCompleted ? '100%' : '0%',
                  backgroundColor: isCompleted ? '#10B981' : '#E5E7EB'
                }}
                transition={{ duration: 0.5 }}
                className="h-1 w-12 mx-2 rounded-full"
              />
            )}
          </div>
        );
      })}
    </div>
  );
}