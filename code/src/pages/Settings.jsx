import React, { useState, useEffect } from "react";
import { User } from "@/api/entities";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { 
  Settings as SettingsIcon, 
  Globe,
  Moon,
  Bell,
  Shield,
  CreditCard,
  HelpCircle,
  LogOut,
  User as UserIcon
} from "lucide-react";
import { motion } from "framer-motion";

export default function Settings() {
  const [user, setUser] = useState(null);
  const [settings, setSettings] = useState({
    language: 'he',
    darkMode: false,
    notifications: true,
    emailNotifications: true,
    matchNotifications: true,
    bookingReminders: true
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadSettings = async () => {
      try {
        const userData = await User.me();
        setUser(userData);
        setSettings({
          ...settings,
          language: userData.locale || 'he'
        });
      } catch (error) {
        console.error("Error loading settings:", error);
      } finally {
        setIsLoading(false);
      }
    };

    loadSettings();
  }, []);

  const updateLanguage = async (newLocale) => {
    try {
      await User.updateMyUserData({ locale: newLocale });
      setSettings({...settings, language: newLocale});
      window.location.reload(); // Refresh to apply RTL changes
    } catch (error) {
      console.error("Error updating language:", error);
    }
  };

  const handleLogout = async () => {
    try {
      await User.logout();
    } catch (error) {
      console.error("Error logging out:", error);
    }
  };

  const locale = settings.language;
  const isRTL = locale === 'he';

  const t = (key) => {
    const translations = {
      settings: { he: "הגדרות", en: "Settings" },
      account: { he: "חשבון", en: "Account" },
      language: { he: "שפה", en: "Language" },
      hebrew: { he: "עברית", en: "Hebrew" },
      english: { he: "אנגלית", en: "English" },
      appearance: { he: "מראה", en: "Appearance" },
      dark_mode: { he: "מצב כהה", en: "Dark Mode" },
      notifications: { he: "התראות", en: "Notifications" },
      push_notifications: { he: "התראות דחיפה", en: "Push Notifications" },
      email_notifications: { he: "התראות אימייל", en: "Email Notifications" },
      match_notifications: { he: "התראות התאמות", en: "Match Notifications" },
      booking_reminders: { he: "תזכורות הזמנות", en: "Booking Reminders" },
      privacy: { he: "פרטיות", en: "Privacy" },
      payment: { he: "תשלום", en: "Payment" },
      payment_methods: { he: "אמצעי תשלום", en: "Payment Methods" },
      support: { he: "תמיכה", en: "Support" },
      help_center: { he: "מרכז עזרה", en: "Help Center" },
      contact_us: { he: "צור קשר", en: "Contact Us" },
      logout: { he: "יציאה", en: "Logout" },
      version: { he: "גרסה", en: "Version" }
    };
    return translations[key]?.[locale] || key;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="w-8 h-8 border-2 border-orange-500 border-t-transparent rounded-full"
        />
      </div>
    );
  }

  return (
    <div className={`min-h-screen p-4 md:p-8 ${isRTL ? 'rtl' : 'ltr'}`} dir={isRTL ? 'rtl' : 'ltr'}>
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <h1 className="text-3xl font-bold text-gray-900 mb-2">{t('settings')}</h1>
        </motion.div>

        {/* Account Settings */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UserIcon className="w-5 h-5 text-orange-500" />
                {t('account')}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-gradient-to-br from-orange-400 to-amber-500 rounded-full flex items-center justify-center text-white text-xl font-bold">
                  {user?.full_name?.[0]?.toUpperCase()}
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{user?.full_name}</h3>
                  <p className="text-gray-600">{user?.email}</p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Globe className="w-5 h-5 text-gray-500" />
                    <span className="font-medium">{t('language')}</span>
                  </div>
                  <Select value={settings.language} onValueChange={updateLanguage}>
                    <SelectTrigger className="w-32">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="he">{t('hebrew')}</SelectItem>
                      <SelectItem value="en">{t('english')}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Notifications */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="w-5 h-5 text-green-500" />
                {t('notifications')}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">{t('push_notifications')}</p>
                    <p className="text-sm text-gray-600">Get notified about matches and bookings</p>
                  </div>
                  <Switch 
                    checked={settings.notifications}
                    onCheckedChange={(checked) => setSettings({...settings, notifications: checked})}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">{t('email_notifications')}</p>
                    <p className="text-sm text-gray-600">Receive emails for important updates</p>
                  </div>
                  <Switch 
                    checked={settings.emailNotifications}
                    onCheckedChange={(checked) => setSettings({...settings, emailNotifications: checked})}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">{t('match_notifications')}</p>
                    <p className="text-sm text-gray-600">New matches and responses</p>
                  </div>
                  <Switch 
                    checked={settings.matchNotifications}
                    onCheckedChange={(checked) => setSettings({...settings, matchNotifications: checked})}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">{t('booking_reminders')}</p>
                    <p className="text-sm text-gray-600">Reminders before your games</p>
                  </div>
                  <Switch 
                    checked={settings.bookingReminders}
                    onCheckedChange={(checked) => setSettings({...settings, bookingReminders: checked})}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Support */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <HelpCircle className="w-5 h-5 text-blue-500" />
                {t('support')}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button variant="outline" className="w-full justify-start">
                <HelpCircle className="w-4 h-4 mr-3" />
                {t('help_center')}
              </Button>
              
              <Button variant="outline" className="w-full justify-start">
                <UserIcon className="w-4 h-4 mr-3" />
                {t('contact_us')}
              </Button>

              <div className="pt-4 border-t">
                <Button 
                  onClick={handleLogout}
                  variant="destructive" 
                  className="w-full"
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  {t('logout')}
                </Button>
              </div>

              <div className="text-center text-sm text-gray-500 pt-4">
                {t('version')} 1.0.0
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}