import React from 'react';
import { motion } from 'framer-motion';
import { Trophy, Award } from 'lucide-react';

const achievementIcons = {
    trophy_gold: { Icon: Trophy, color: "text-amber-400" },
    trophy_silver: { Icon: Trophy, color: "text-slate-400" },
    medal_bronze: { Icon: Award, color: "text-yellow-600" },
    participant: { Icon: Award, color: "text-gray-500" },
};

export default function Achievements({ achievements, isRTL }) {
    if (!achievements || achievements.length === 0) {
        return (
            <div className="text-center py-8 text-gray-500">
                <Trophy className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                <p>{isRTL ? 'עדיין אין הישגים' : 'No achievements yet'}</p>
                <p className="text-sm">{isRTL ? 'השתתף בטורנירים כדי לזכות בפרסים!' : 'Participate in tournaments to win awards!'}</p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {achievements.map((achievement, index) => {
                const { Icon, color } = achievementIcons[achievement.type] || achievementIcons.participant;
                return (
                    <motion.div
                        key={achievement.id}
                        initial={{ opacity: 0, x: isRTL ? 50 : -50 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.15 }}
                        whileHover={{ 
                            scale: 1.05, 
                            boxShadow: '0px 10px 20px rgba(0,0,0,0.1)' 
                        }}
                        className="flex items-center gap-4 p-4 bg-gradient-to-r from-gray-50 to-white rounded-xl border"
                    >
                        <motion.div 
                            className={`relative w-16 h-16 flex items-center justify-center`}
                            animate={{ rotate: [0, 5, -5, 0] }}
                            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                        >
                           <Icon className={`w-10 h-10 ${color}`} />
                           {/* אפקט הילה זוהרת לגביעי זהב */}
                           {achievement.type === 'trophy_gold' && (
                               <motion.div 
                                className="absolute inset-0 bg-amber-400 rounded-full blur-lg opacity-50"
                                animate={{ scale: [1, 1.2, 1] }}
                                transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                               />
                           )}
                        </motion.div>
                        <div className="flex-1">
                            <p className="font-bold text-gray-900">{achievement.title}</p>
                            <p className="text-sm text-gray-600">
                                {new Date(achievement.date_awarded).toLocaleDateString(isRTL ? 'he-IL' : 'en-US', { year: 'numeric', month: 'long' })}
                            </p>
                        </div>
                    </motion.div>
                );
            })}
        </div>
    );
}