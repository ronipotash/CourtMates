import React, { useState, useEffect } from "react";
import { User } from "@/api/entities";
import { createPageUrl } from "@/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { 
  Activity,
  ArrowRight,
  Users,
  Trophy,
  MapPin
} from "lucide-react";
import { motion } from "framer-motion";

export default function Welcome() {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isCheckingProfile, setIsCheckingProfile] = useState(true);

  useEffect(() => {
    checkUserProfile();
  }, []);

  const checkUserProfile = async () => {
    try {
      const userData = await User.me();
      setUser(userData);
      
      // בדיקה אם המשתמש השלים את הפרופיל הבסיסי
      const hasBasicInfo = userData.phone && 
                          userData.location_city && 
                          userData.full_name;
      
      if (hasBasicInfo) {
        // אם הפרופיל מלא, מעבר לדף הבית
        window.location.href = createPageUrl('Home');
        return;
      }
      
      // אם הפרופיל לא מלא, נשאר בדף הכירות
      setIsCheckingProfile(false);
      
    } catch (error) {
      // אם המשתמש לא מחובר, מעבר לכניסה
      await User.login();
    } finally {
      setIsLoading(false);
    }
  };

  const startOnboarding = () => {
    window.location.href = createPageUrl('Onboarding');
  };

  const t = (key) => {
    const translations = {
      welcome_title: { he: "ברוכים הבאים לקורט-מייטס!", en: "Welcome to CourtMates!" },
      welcome_subtitle: { he: "האפליקציה לחיבור שחקני טניס בישראל", en: "The app for connecting tennis players in Israel" },
      get_started: { he: "בואו נתחיל", en: "Let's Get Started" },
      create_profile: { he: "צור פרופיל", en: "Create Profile" },
      find_partners: { he: "מצא שותפים למשחק", en: "Find Playing Partners" },
      book_courts: { he: "הזמן מגרשים", en: "Book Courts" },
      track_progress: { he: "עקוב אחר ההתקדמות", en: "Track Progress" },
      checking_profile: { he: "בודק פרופיל...", en: "Checking profile..." }
    };
    return translations[key]?.he || key;
  };

  if (isLoading || isCheckingProfile) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-orange-50 via-yellow-50 to-green-50" dir="rtl">
        <motion.div className="text-center">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            className="w-20 h-20 bg-gradient-to-br from-orange-500 to-amber-500 rounded-full flex items-center justify-center mx-auto mb-4 shadow-xl"
          >
            <Activity className="w-10 h-10 text-white" />
          </motion.div>
          <p className="text-gray-600">{t('checking_profile')}</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-yellow-50 to-green-50 p-4 flex items-center justify-center" dir="rtl">
      {/* אנימציית רקע */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <motion.div
          animate={{ 
            rotate: 360,
            x: [0, 100, 0],
            y: [0, 50, 0]
          }}
          transition={{ 
            duration: 20, 
            repeat: Infinity, 
            ease: "linear" 
          }}
          className="absolute top-10 right-10 w-8 h-8 bg-yellow-400 rounded-full opacity-20"
        />
        <motion.div
          animate={{ 
            rotate: -360,
            x: [0, -80, 0],
            y: [0, 80, 0]
          }}
          transition={{ 
            duration: 25, 
            repeat: Infinity, 
            ease: "linear" 
          }}
          className="absolute bottom-20 left-20 w-6 h-6 bg-green-400 rounded-full opacity-20"
        />
        <motion.div
          animate={{ 
            scale: [1, 1.2, 1],
            opacity: [0.1, 0.3, 0.1]
          }}
          transition={{ 
            duration: 3, 
            repeat: Infinity, 
            ease: "easeInOut" 
          }}
          className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-32 h-32 bg-orange-300 rounded-full"
        />
      </div>

      <div className="max-w-lg w-full relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <Card className="shadow-2xl border-0 bg-white/95 backdrop-blur-sm overflow-hidden">
            <CardContent className="p-8 text-center">
              {/* לוגו מואנמט */}
              <motion.div
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ 
                  duration: 0.8, 
                  type: "spring", 
                  stiffness: 100 
                }}
                className="w-24 h-24 bg-gradient-to-br from-orange-500 to-amber-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-xl"
              >
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                >
                  <Activity className="w-12 h-12 text-white" />
                </motion.div>
              </motion.div>

              {/* כותרות */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <h1 className="text-3xl font-bold text-gray-900 mb-3">
                  {t('welcome_title')}
                </h1>
                <p className="text-gray-600 text-lg mb-8">
                  {t('welcome_subtitle')}
                </p>
              </motion.div>

              {/* תכונות עיקריות */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="space-y-4 mb-8"
              >
                <div className="flex items-center gap-4 p-4 bg-orange-50 rounded-lg">
                  <div className="w-12 h-12 bg-orange-500 rounded-full flex items-center justify-center">
                    <Users className="w-6 h-6 text-white" />
                  </div>
                  <div className="text-right flex-1">
                    <h3 className="font-semibold text-gray-900">{t('find_partners')}</h3>
                    <p className="text-sm text-gray-600">התאמה חכמה לפי רמה וסגנון</p>
                  </div>
                </div>

                <div className="flex items-center gap-4 p-4 bg-green-50 rounded-lg">
                  <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center">
                    <MapPin className="w-6 h-6 text-white" />
                  </div>
                  <div className="text-right flex-1">
                    <h3 className="font-semibold text-gray-900">{t('book_courts')}</h3>
                    <p className="text-sm text-gray-600">הזמנת מגרשים עם חלוקת תשלום</p>
                  </div>
                </div>

                <div className="flex items-center gap-4 p-4 bg-yellow-50 rounded-lg">
                  <div className="w-12 h-12 bg-yellow-500 rounded-full flex items-center justify-center">
                    <Trophy className="w-6 h-6 text-white" />
                  </div>
                  <div className="text-right flex-1">
                    <h3 className="font-semibold text-gray-900">{t('track_progress')}</h3>
                    <p className="text-sm text-gray-600">מעקב אחר דירוגים וביצועים</p>
                  </div>
                </div>
              </motion.div>

              {/* כפתור התחלה */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 }}
              >
                <Button
                  onClick={startOnboarding}
                  size="lg"
                  className="w-full bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white shadow-lg hover:shadow-xl transition-all duration-200 h-14 text-lg"
                >
                  {t('get_started')}
                  <ArrowRight className="w-5 h-5 mr-2" />
                </Button>
              </motion.div>

              {/* אינדיקטור שלבים */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.9 }}
                className="flex justify-center gap-2 mt-6"
              >
                {Array.from({ length: 4 }, (_, i) => (
                  <div
                    key={i}
                    className="w-2 h-2 bg-orange-300 rounded-full"
                  />
                ))}
              </motion.div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}