import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function TennisLoader({ isLoading = true, message = "טוען..." }) {
  return (
    <AnimatePresence>
      {isLoading && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-gradient-to-br from-orange-50 via-yellow-50 to-green-50 flex items-center justify-center z-50"
        >
          <div className="text-center">
            {/* כדור טניס מתפרק וחוזר - גרסה משופרת */}
            <div className="relative w-24 h-24 mx-auto mb-6">
              <motion.div
                className="absolute inset-0"
                animate={{
                  rotate: [0, 360, 720, 1080],
                  scale: [1, 1.2, 0.3, 1]
                }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
              >
                {/* כדור טניס עיקרי עם SVG למראה ריאליסטי */}
                <div className="w-24 h-24 bg-gradient-to-br from-[#dffc03] to-[#b4cc00] rounded-full shadow-2xl relative overflow-hidden">
                  <motion.div
                    className="absolute inset-0"
                    animate={{
                      rotate: 360,
                    }}
                    transition={{
                      duration: 4,
                      repeat: Infinity,
                      ease: "linear"
                    }}
                  >
                    <svg viewBox="0 0 100 100" className="w-full h-full">
                      <path 
                        d="M 50,0 A 50,50 0 0,1 50,100" 
                        stroke="rgba(255, 255, 255, 0.7)" 
                        strokeWidth="5" 
                        fill="none" 
                        transform="rotate(-30 50 50)"
                      />
                      <path 
                        d="M 50,0 A 50,50 0 0,0 50,100" 
                        stroke="rgba(255, 255, 255, 0.7)" 
                        strokeWidth="5" 
                        fill="none" 
                        transform="rotate(-30 50 50)"
                      />
                    </svg>
                  </motion.div>
                </div>
              </motion.div>

              {/* חלקיקים מתפרקים */}
              {[...Array(8)].map((_, i) => (
                <motion.div
                  key={i}
                  className="absolute w-2 h-2 bg-[#c6e000] rounded-full"
                  style={{
                    top: '50%',
                    left: '50%',
                  }}
                  animate={{
                    x: [0, Math.cos(i * 45 * Math.PI / 180) * 40, 0],
                    y: [0, Math.sin(i * 45 * Math.PI / 180) * 40, 0],
                    opacity: [0, 1, 0],
                    scale: [0, 1, 0]
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    delay: i * 0.1,
                    ease: "easeInOut"
                  }}
                />
              ))}
            </div>

            {/* הודעת טעינה */}
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-xl font-semibold text-orange-700 mb-2"
            >
              {message}
            </motion.p>
            
            {/* נקודות אנימציה */}
            <div className="flex justify-center gap-2">
              {[...Array(3)].map((_, i) => (
                <motion.div
                  key={i}
                  className="w-3 h-3 bg-orange-500 rounded-full"
                  animate={{
                    scale: [1, 1.5, 1],
                    opacity: [0.5, 1, 0.5]
                  }}
                  transition={{
                    duration: 1,
                    repeat: Infinity,
                    delay: i * 0.3,
                    ease: "easeInOut"
                  }}
                />
              ))}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}