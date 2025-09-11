import React, { useState, useEffect } from "react";
import { User } from "@/api/entities";
import { Racket } from "@/api/entities";
import PlayerCard from "@/components/profile/PlayerCard";
import TennisLoader from "@/components/ui/TennisLoader";
import { Button } from "@/components/ui/button";
import { ArrowRight, RotateCcw, Hand } from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { motion } from "framer-motion";

export default function PlayerCardPage() {
  const [user, setUser] = useState(null);
  const [rackets, setRackets] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadPlayerData();
  }, []);

  const loadPlayerData = async () => {
    try {
      const userData = await User.me();
      setUser(userData);

      if (userData) {
        const userRackets = await Racket.filter({ user_id: userData.id });
        setRackets(userRackets);
      }
    } catch (error) {
      console.error("Error loading player data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const locale = user?.locale || 'he';
  const isRTL = locale === 'he';

  if (isLoading) {
    return <TennisLoader message={isRTL ? "טוען כרטיס שחקן..." : "Loading player card..."} />;
  }

  return (
    <div className={`min-h-screen p-4 md:p-8 ${isRTL ? 'rtl' : 'ltr'}`} dir={isRTL ? 'rtl' : 'ltr'}>
      {/* רקע מאנימציה */}
      <div className="fixed inset-0 bg-gradient-to-br from-amber-50 via-yellow-50 to-orange-50 -z-10">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_80%,rgba(245,158,11,0.1)_0%,transparent_50%)]"></div>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(251,191,36,0.1)_0%,transparent_50%)]"></div>
      </div>

      <div className="max-w-7xl mx-auto">
        
        {/* כותרת */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-4xl font-bold bg-gradient-to-r from-amber-600 via-yellow-600 to-amber-600 bg-clip-text text-transparent mb-4">
            ✨ {isRTL ? 'כרטיס השחקן שלי' : 'My Elite Player Card'} ✨
          </h1>
          <p className="text-gray-600 text-lg">
            {isRTL ? 'כרטיס תלת-ממדי אינטרקטיבי בסגנון פרימיום' : '3D Interactive Premium Style Card'}
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          
          {/* הכרטיס */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8, rotateY: -30 }}
            animate={{ opacity: 1, scale: 1, rotateY: 0 }}
            transition={{ delay: 0.2, duration: 0.8, ease: "easeOut" }}
            className="lg:col-span-3 flex justify-center"
          >
            <PlayerCard user={user} rackets={rackets} />
          </motion.div>

          {/* פאנל מידע וכלים */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5, duration: 0.8 }}
            className="lg:col-span-2 space-y-6"
          >
            
            {/* הוראות שימוש */}
            <div className="bg-gradient-to-br from-blue-50 to-indigo-100 border border-blue-200 rounded-xl p-6 shadow-lg">
              <h3 className="text-lg font-bold text-blue-900 mb-4 flex items-center gap-2">
                <Hand className="w-5 h-5" />
                {isRTL ? '🎮 איך להשתמש?' : '🎮 How to Use?'}
              </h3>
              <div className="space-y-3 text-blue-800">
                <motion.div 
                  className="flex items-start gap-3 p-3 bg-white/50 rounded-lg"
                  whileHover={{ scale: 1.02 }}
                >
                  <span className="text-2xl">👆</span>
                  <div>
                    <p className="font-semibold">{isRTL ? 'לחץ להפיכה' : 'Click to Flip'}</p>
                    <p className="text-sm">{isRTL ? 'לחץ על הכרטיס כדי לראות את הצד האחורי' : 'Click the card to see the back side'}</p>
                  </div>
                </motion.div>
                
                <motion.div 
                  className="flex items-start gap-3 p-3 bg-white/50 rounded-lg"
                  whileHover={{ scale: 1.02 }}
                >
                  <span className="text-2xl">🎮</span>
                  <div>
                    <p className="font-semibold">{isRTL ? 'גרור להזיז' : 'Drag to Move'}</p>
                    <p className="text-sm">{isRTL ? 'גרור את הכרטיס כדי להזיז אותו במרחב' : 'Drag the card to move it in 3D space'}</p>
                  </div>
                </motion.div>
                
                <motion.div 
                  className="flex items-start gap-3 p-3 bg-white/50 rounded-lg"
                  whileHover={{ scale: 1.02 }}
                >
                  <span className="text-2xl">🔄</span>
                  <div>
                    <p className="font-semibold">{isRTL ? 'סיבוב תלת-ממדי' : '3D Rotation'}</p>
                    <p className="text-sm">{isRTL ? 'הכרטיס מגיב לתנועת העכבר ומסתובב' : 'Card responds to mouse movement and rotates'}</p>
                  </div>
                </motion.div>
              </div>
            </div>

            {/* פיצ'רים מתקדמים */}
            <div className="bg-gradient-to-br from-purple-50 to-pink-100 border border-purple-200 rounded-xl p-6 shadow-lg">
              <h3 className="text-lg font-bold text-purple-900 mb-4">
                {isRTL ? '✨ פיצ\'רים מתקדמים' : '✨ Advanced Features'}
              </h3>
              <div className="space-y-2 text-purple-800 text-sm">
                <div className="flex items-center gap-2">
                  <span>🎨</span>
                  <span>{isRTL ? 'עיצוב פרימיום בסגנון אולד מאני' : 'Premium Old-School Design'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span>🌟</span>
                  <span>{isRTL ? 'אנימציות זוהר ותנועה חלקות' : 'Glowing Animations & Smooth Movement'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span>📱</span>
                  <span>{isRTL ? 'שיתוף ישיר לרשתות חברתיות' : 'Direct Social Media Sharing'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span>🏆</span>
                  <span>{isRTL ? 'הצגת הישגים וסטטיסטיקות' : 'Achievements & Statistics Display'}</span>
                </div>
              </div>
            </div>

            {/* כפתור חזרה */}
            <Link to={createPageUrl("Profile")}>
              <Button variant="outline" className="w-full h-12 text-lg hover:bg-amber-50 border-amber-300">
                <ArrowRight className={`w-5 h-5 ${isRTL ? 'ml-2' : 'mr-2'}`} />
                {isRTL ? 'חזור לפרופיל' : 'Back to Profile'}
              </Button>
            </Link>
          </motion.div>
        </div>

        {/* מידע נוסף */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="text-center mt-16 p-8 bg-gradient-to-r from-amber-100 via-yellow-50 to-amber-100 rounded-2xl shadow-xl border border-amber-200"
        >
          <motion.div
            animate={{ 
              rotateZ: [0, 1, -1, 0],
              scale: [1, 1.02, 1]
            }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          >
            <h3 className="text-2xl font-bold bg-gradient-to-r from-amber-700 via-yellow-600 to-amber-700 bg-clip-text text-transparent mb-3">
              {isRTL ? '🏆 למה כרטיס אלייט?' : '🏆 Why Elite Card?'}
            </h3>
          </motion.div>
          <p className="text-gray-700 max-w-3xl mx-auto leading-relaxed">
            {isRTL 
              ? 'כרטיס השחקן האלייט שלך מציג את הפרופיל המקצועי שלך בצורה תלת-ממדית מרשימה. עם טכנולוגיה מתקדמת, אנימציות חלקות ועיצוב יוקרתי - זהו הכרטיס הכי מתקדם בקהילת הטניס הישראלית!'
              : 'Your Elite Player Card showcases your professional profile in stunning 3D. With advanced technology, smooth animations, and luxury design - this is the most advanced card in the Israeli tennis community!'
            }
          </p>
        </motion.div>
      </div>
    </div>
  );
}