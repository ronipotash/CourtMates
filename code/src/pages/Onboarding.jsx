
import React, { useState, useEffect, useRef } from "react";
import { User } from "@/api/entities";
import { Racket } from "@/api/entities";
import { createPageUrl } from "@/utils";
import { UploadFile } from "@/api/integrations";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import SkillLevelGuide from "@/components/profile/SkillLevelGuide";
import {
  User as UserIcon,
  Camera,
  MapPin,
  Trophy,
  Target,
  Activity,
  ArrowRight,
  ArrowLeft,
  Check,
  Clock,
  Star
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const racketData = {
  "Wilson": ["Pro Staff", "Blade", "Clash", "Ultra", "Shift"],
  "Babolat": ["Pure Aero", "Pure Drive", "Pure Strike"],
  "Head": ["Speed", "Radical", "Prestige", "Gravity", "Extreme"],
  "Yonex": ["Ezone", "Vcore", "Percept"],
  "Tecnifibre": ["T-Fight", "TF40", "Tempo"],
  "Prince": ["Phantom", "Tour", "Twistpower"],
  "Dunlop": ["CX", "SX", "FX"],
  "Other": ["אחר"],
};

const stringTypes = [
  { value: 'polyester', label: 'פוליאסטר (Polyester)' },
  { value: 'multifilament', label: 'מולטיפילמנט (Multifilament)' },
  { value: 'natural_gut', label: 'מעי טבעי (Natural Gut)' },
  { value: 'synthetic_gut', label: 'מעי סינטטי (Synthetic Gut)' },
  { value: 'hybrid', label: 'היברידי (Hybrid)' },
];

export default function Onboarding() {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    // שלב 1 - פרטים בסיסיים (חובה)
    full_name: '',
    age: '',
    gender: '',
    height: '',
    profile_image: '',
    location_city: '',
    phone: '',
    bio: '',

    // שלב 2 - נתוני טניס בסיסיים
    play_style: 'baseline',
    dominant_hand: 'right',
    years_playing: '',
    itn_rating: null,
    fitness_level: 'intermediate',

    // שלב 3 - מחבט, יעדים והעדפות
    racket_brand: '',
    racket_model: '',
    string_type: '',
    tension_kg: '',
    preferred_surfaces: ['hard'],
    availability_hours: 'flexible',
    preferred_game_duration: '1hour',
    goals: []
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [completedSteps, setCompletedSteps] = useState([]);
  const fileInputRef = useRef(null);

  const totalSteps = 3;
  const currentProgress = (currentStep / totalSteps) * 100;

  const t = (key) => {
    const translations = {
      welcome_title: { he: "ברוכים הבאים לקורט-מייטס!", en: "Welcome to CourtMates!" },
      welcome_subtitle: { he: "בואו ניצור את הפרופיל המושלם שלכם", en: "Let's create your perfect tennis profile" },
      step_of: { he: "שלב", en: "Step" },
      basic_info: { he: "פרטים בסיסיים", en: "Basic Info" },
      tennis_profile: { he: "פרופיל טניס", en: "Tennis Profile" },
      preferences: { he: "ציוד, יעדים והעדפות", en: "Equipment, Goals & Preferences" },
      full_name: { he: "שם מלא", en: "Full Name" },
      age: { he: "גיל", en: "Age" },
      gender: { he: "מין", en: "Gender" },
      male: { he: "זכר", en: "Male" },
      female: { he: "נקבה", en: "Female" },
      height: { he: "גובה (ס״מ)", en: "Height (cm)" },
      city: { he: "עיר", en: "City" },
      phone: { he: "טלפון", en: "Phone" },
      upload_photo: { he: "העלה תמונה", en: "Upload Photo" },
      continue: { he: "המשך", en: "Continue" },
      back: { he: "חזור", en: "Back" },
      skip_for_now: { he: "דלג לעכשיו", en: "Skip for now" },
      play_style: { he: "סגנון משחק", en: "Play Style" },
      baseline: { he: "קו בסיס", en: "Baseline" },
      serve_volley: { he: "הגשה ורשת", en: "Serve & Volley" },
      all_court: { he: "כל המגרש", en: "All Court" },
      dominant_hand: { he: "יד דומיננטית", en: "Dominant Hand" },
      right: { he: "ימין", en: "Right" },
      left: { he: "שמאל", en: "Left" },
      years_playing: { he: "שנות משחק", en: "Years Playing" },
      skill_level_itn: { he: "רמת משחק (ITN)", en: "Skill Level (ITN)" },
      skill_level_desc: { he: "בחר רמה מ-1 (מקצוען) עד 10 (מתחיל). לחץ על (?) לעזרה.", en: "Choose level from 1 (Pro) to 10 (Beginner). Press (?) for help." },
      fitness_level: { he: "רמת כושר", en: "Fitness Level" },
      beginner_fitness: { he: "מתחיל", en: "Beginner" },
      intermediate_fitness: { he: "בינוני", en: "Intermediate" },
      advanced_fitness: { he: "מתקדם", en: "Advanced" },
      athlete_fitness: { he: "אתלט", en: "Athlete" },
      racket_brand: { he: "מותג מחבט", en: "Racket Brand" },
      racket_model: { he: "דגם מחבט", en: "Racket Model" },
      string_type: { he: "סוג גידים (אופציונלי)", en: "String Type (Optional)" },
      string_tension: { he: "מתח שזירה בק״ג (אופציונלי)", en: "String Tension in kg (Optional)" },
      preferred_surfaces: { he: "משטחים מועדפים", en: "Preferred Surfaces" },
      hard: { he: "קשיח", en: "Hard" },
      clay: { he: "חימר", en: "Clay" },
      grass: { he: "דשא", en: "Grass" },
      indoor: { he: "פנים", en: "Indoor" },
      availability: { he: "זמינות", en: "Availability" },
      flexible: { he: "גמיש", en: "Flexible" },
      mornings: { he: "בקרים", en: "Mornings" },
      evenings: { he: "ערבים", en: "Evenings" },
      afternoons: { he: "אחה״צ", en: "Afternoons" },
      weekends: { he: "סופ״ש", en: "Weekends" },
      preferred_game_duration: { he: "משך משחק מועדף", en: "Preferred Game Duration" },
      "30min": { he: "30 דקות", en: "30 minutes" },
      "1hour": { he: "שעה", en: "1 hour" },
      "1.5hours": { he: "שעה וחצי", en: "1.5 hours" },
      "2hours": { he: "שעתיים", en: "2 hours" },
      goals: { he: "מטרות", en: "Goals" },
      improve_skills: { he: "שיפור כישורים", en: "Improve Skills" },
      stay_fit: { he: "שמירה על כושר", en: "Stay Fit" },
      compete: { he: "התחרות", en: "Compete" },
      social: { he: "חברתי", en: "Social" },
      fun: { he: "כיף", en: "Fun" },
      finish_setup: { he: "סיים הגדרה", en: "Finish Setup" },
      create_profile: { he: "צור פרופיל", en: "Create Profile" },
      bio: { he: "קצת עליי", en: "About Me" },
      bio_placeholder: { he: "ספר על סגנון המשחק שלך, מה אתה מחפש בשותף, וכל דבר אחר שיעזור לאחרים להכיר אותך...", en: "Tell us about your play style, what you're looking for in a partner, and anything else to help others get to know you..." },
      required_field: { he: "שדה חובה", en: "Required field" }
    };
    return translations[key]?.he || key;
  };

  const validateStep = (step) => {
    switch (step) {
      case 1:
        return formData.full_name && formData.age && formData.gender && formData.location_city && formData.phone && formData.profile_image && formData.bio;
      case 2:
        return formData.play_style && formData.dominant_hand && formData.itn_rating !== null && formData.years_playing;
      case 3:
        return true;
      default:
        return false;
    }
  };

  const nextStep = () => {
    if (currentStep < totalSteps && validateStep(currentStep)) {
      setCompletedSteps([...completedSteps, currentStep]);
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const skipStep = () => {
    if (currentStep === 1) return;
    nextStep();
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const { file_url } = await UploadFile({ file });
      setFormData({ ...formData, profile_image: file_url });
    } catch (error) {
      console.error("Error uploading image:", error);
    } finally {
      setIsUploading(false);
    }
  };

  const finishOnboarding = async () => {
    setIsSubmitting(true);
    try {
      await User.updateMyUserData({
        phone: formData.phone,
        age: parseInt(formData.age),
        gender: formData.gender,
        height: formData.height ? parseInt(formData.height) : undefined,
        location_city: formData.location_city,
        full_name: formData.full_name,
        locale: 'he',
        itn_rating: formData.itn_rating,
        years_playing: parseInt(formData.years_playing),
        play_style: formData.play_style,
        dominant_hand: formData.dominant_hand,
        preferred_surfaces: formData.preferred_surfaces,
        profile_image: formData.profile_image,
        is_available: true,
        availability_hours: formData.availability_hours,
        preferred_game_duration: formData.preferred_game_duration,
        fitness_level: formData.fitness_level,
        goals: formData.goals,
        bio: formData.bio
      });

      // אם יש פרטי מחבט, ניצור אותו
      if (formData.racket_brand && formData.racket_model) {
        const userData = await User.me();
        await Racket.create({
          user_id: userData.id,
          role: 'primary',
          brand: formData.racket_brand,
          model: formData.racket_model,
          string_type: formData.string_type || undefined,
          tension_kg: formData.tension_kg ? Number(formData.tension_kg) : undefined
        });
      }

      // מעבר לדף הבית
      window.location.href = createPageUrl('Home');

    } catch (error) {
      console.error("Error completing onboarding:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleSurface = (surface) => {
    const current = formData.preferred_surfaces || [];
    if (current.includes(surface)) {
      setFormData({
        ...formData,
        preferred_surfaces: current.filter(s => s !== surface)
      });
    } else {
      setFormData({
        ...formData,
        preferred_surfaces: [...current, surface]
      });
    }
  };

  const toggleGoal = (goal) => {
    const current = formData.goals || [];
    if (current.includes(goal)) {
      setFormData({
        ...formData,
        goals: current.filter(g => g !== goal)
      });
    } else {
      setFormData({
        ...formData,
        goals: [...current, goal]
      });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-yellow-50 to-green-50 p-4" dir="rtl">
      {/* אנימציית רקע טניס */}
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
      </div>

      <div className="max-w-2xl mx-auto">
        {/* כותרת וקידמה */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="w-20 h-20 bg-gradient-to-br from-orange-500 to-amber-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-xl">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
            >
              <Activity className="w-10 h-10 text-white" />
            </motion.div>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">{t('welcome_title')}</h1>
          <p className="text-gray-600 mb-6">{t('welcome_subtitle')}</p>

          {/* תצוגת התקדמות */}
          <div className="bg-white rounded-full p-2 shadow-lg mb-4">
            <Progress value={currentProgress} className="h-2" />
          </div>
          <p className="text-sm text-gray-500">
            {t('step_of')} {currentStep} מתוך {totalSteps}
          </p>
        </motion.div>

        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            transition={{ duration: 0.3 }}
          >
            <Card className="shadow-xl border-0 bg-white/95 backdrop-blur-sm">
              <CardContent className="p-8">

                {/* שלב 1: פרטים בסיסיים */}
                {currentStep === 1 && (
                  <div className="space-y-6">
                    <div className="text-center mb-6">
                      <UserIcon className="w-12 h-12 mx-auto text-orange-500 mb-3" />
                      <h2 className="text-2xl font-bold text-gray-900">{t('basic_info')}</h2>
                      <p className="text-gray-600">פרטים חיוניים לפרופיל שלך</p>
                    </div>

                    {/* תמונת פרופיל */}
                    <div className="text-center">
                      <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleImageUpload}
                        className="hidden"
                        accept="image/*"
                      />
                      <div
                        className="relative w-24 h-24 mx-auto mb-2 cursor-pointer group"
                        onClick={() => !isUploading && fileInputRef.current.click()}
                      >
                        <div className={`w-24 h-24 bg-gradient-to-br from-orange-400 to-amber-500 rounded-full flex items-center justify-center text-white text-2xl font-bold transition-all duration-300 ${isUploading ? 'opacity-50' : ''}`}>
                          {formData.profile_image ? (
                            <img src={formData.profile_image} alt="Profile" className="w-full h-full object-cover rounded-full" />
                          ) : (
                            formData.full_name?.[0]?.toUpperCase() || '?'
                          )}
                        </div>
                        <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-40 rounded-full flex items-center justify-center transition-all duration-300">
                          <Camera className="w-8 h-8 text-white opacity-0 group-hover:opacity-100" />
                        </div>
                        {isUploading && (
                          <div className="absolute inset-0 flex items-center justify-center">
                            <div className="w-8 h-8 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          </div>
                        )}
                      </div>
                      <Label className="text-sm font-medium text-gray-700">{t('upload_photo')} *</Label>
                    </div>

                    <div className="grid grid-cols-1 gap-4">
                      <div>
                        <Label className="text-sm font-medium text-gray-700 mb-2 block">
                          {t('full_name')} *
                        </Label>
                        <Input
                          value={formData.full_name}
                          onChange={(e) => setFormData({...formData, full_name: e.target.value})}
                          placeholder="השם המלא שלך"
                          required
                        />
                      </div>

                      <div className="grid grid-cols-3 gap-4">
                        <div>
                          <Label className="text-sm font-medium text-gray-700 mb-2 block">
                            {t('age')} *
                          </Label>
                          <Input
                            type="number"
                            value={formData.age}
                            onChange={(e) => setFormData({...formData, age: e.target.value})}
                            placeholder="25"
                            min="16"
                            max="80"
                            required
                          />
                        </div>
                        <div>
                          <Label className="text-sm font-medium text-gray-700 mb-2 block">
                            {t('gender')} *
                          </Label>
                          <Select value={formData.gender} onValueChange={(value) => setFormData({...formData, gender: value})}>
                            <SelectTrigger>
                              <SelectValue placeholder="בחר מין" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="male">{t('male')}</SelectItem>
                              <SelectItem value="female">{t('female')}</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label className="text-sm font-medium text-gray-700 mb-2 block">
                            {t('height')}
                          </Label>
                          <Input
                            type="number"
                            value={formData.height}
                            onChange={(e) => setFormData({...formData, height: e.target.value})}
                            placeholder="175"
                            min="140"
                            max="220"
                          />
                        </div>
                      </div>

                      <div>
                        <Label className="text-sm font-medium text-gray-700 mb-2 block">
                          {t('city')} *
                        </Label>
                        <Input
                          value={formData.location_city}
                          onChange={(e) => setFormData({...formData, location_city: e.target.value})}
                          placeholder="תל אביב"
                          required
                        />
                      </div>

                      <div>
                        <Label className="text-sm font-medium text-gray-700 mb-2 block">
                          {t('phone')} *
                        </Label>
                        <Input
                          value={formData.phone}
                          onChange={(e) => setFormData({...formData, phone: e.target.value})}
                          placeholder="050-1234567"
                          required
                        />
                      </div>

                      <div>
                        <Label className="text-sm font-medium text-gray-700 mb-2 block" htmlFor="bio">
                          {t('bio')} *
                        </Label>
                        <Textarea
                          id="bio"
                          value={formData.bio}
                          onChange={(e) => setFormData({...formData, bio: e.target.value})}
                          placeholder={t('bio_placeholder')}
                          required
                          className="h-28"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* שלב 2: פרופיל טניס */}
                {currentStep === 2 && (
                  <div className="space-y-6">
                    <div className="text-center mb-6">
                      <Trophy className="w-12 h-12 mx-auto text-green-500 mb-3" />
                      <h2 className="text-2xl font-bold text-gray-900">{t('tennis_profile')}</h2>
                      <p className="text-gray-600">ספר לנו על הטניס שלך</p>
                    </div>

                    <div className="space-y-6">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label className="text-sm font-medium text-gray-700 mb-2 block">
                            {t('years_playing')} *
                          </Label>
                          <Input
                            type="number"
                            value={formData.years_playing}
                            onChange={(e) => setFormData({...formData, years_playing: e.target.value})}
                            placeholder="5"
                            min="0"
                            max="50"
                            required
                          />
                        </div>
                        <div>
                          <Label className="text-sm font-medium text-gray-700 mb-2 block">
                            {t('fitness_level')}
                          </Label>
                          <Select value={formData.fitness_level} onValueChange={(value) => setFormData({...formData, fitness_level: value})}>
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="beginner">{t('beginner_fitness')}</SelectItem>
                              <SelectItem value="intermediate">{t('intermediate_fitness')}</SelectItem>
                              <SelectItem value="advanced">{t('advanced_fitness')}</SelectItem>
                              <SelectItem value="athlete">{t('athlete_fitness')}</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      {/* ITN Rating section */}
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <Label className="text-sm font-medium text-gray-700">
                            {t('skill_level_itn')}
                          </Label>
                          <SkillLevelGuide />
                        </div>
                        <p className="text-xs text-gray-500 mb-3">{t('skill_level_desc')}</p>
                        <Select value={formData.itn_rating?.toString()} onValueChange={(value) => setFormData({...formData, itn_rating: Number(value)})}>
                          <SelectTrigger>
                            <SelectValue placeholder="בחר רמת משחק" />
                          </SelectTrigger>
                          <SelectContent>
                            {/* ITN levels are 1 (pro) to 10 (beginner) */}
                            {Array.from({ length: 10 }, (_, i) => i + 1).map(level => (
                              <SelectItem key={level} value={level.toString()}>
                                רמה {level}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <Label className="text-sm font-medium text-gray-700 mb-3 block">
                          {t('play_style')}
                        </Label>
                        <div className="grid grid-cols-3 gap-3">
                          {['baseline', 'serve_volley', 'all_court'].map(style => (
                            <Button
                              key={style}
                              variant={formData.play_style === style ? 'default' : 'outline'}
                              onClick={() => setFormData({...formData, play_style: style})}
                              className={`h-16 ${formData.play_style === style ? 'bg-orange-500 hover:bg-orange-600' : ''}`}
                            >
                              <div className="text-center">
                                <Target className="w-6 h-6 mx-auto mb-1" />
                                <span className="text-xs">{t(style)}</span>
                              </div>
                            </Button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <Label className="text-sm font-medium text-gray-700 mb-3 block">
                          {t('dominant_hand')}
                        </Label>
                        <div className="grid grid-cols-2 gap-4">
                          {['right', 'left'].map(hand => (
                            <Button
                              key={hand}
                              variant={formData.dominant_hand === hand ? 'default' : 'outline'}
                              onClick={() => setFormData({...formData, dominant_hand: hand})}
                              className={`h-12 ${formData.dominant_hand === hand ? 'bg-orange-500 hover:bg-orange-600' : ''}`}
                            >
                              {t(hand)}
                            </Button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* שלב 3: ציוד, יעדים והעדפות */}
                {currentStep === 3 && (
                  <div className="space-y-6">
                    <div className="text-center mb-6">
                      {/* Using MapPin as icon for combined preferences step */}
                      <MapPin className="w-12 h-12 mx-auto text-purple-500 mb-3" />
                      <h2 className="text-2xl font-bold text-gray-900">{t('preferences')}</h2>
                      <p className="text-gray-600">ציוד, יעדים והעדפות אישיות</p>
                    </div>

                    <div className="space-y-6">
                      {/* Racket Brand & Model */}
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label className="text-sm font-medium text-gray-700 mb-2 block">
                            {t('racket_brand')}
                          </Label>
                           <Select
                            value={formData.racket_brand}
                            onValueChange={(value) => setFormData({...formData, racket_brand: value, racket_model: ''})}
                          >
                            <SelectTrigger>
                                <SelectValue placeholder="בחר מותג" />
                            </SelectTrigger>
                            <SelectContent>
                                {Object.keys(racketData).map(brand => (
                                    <SelectItem key={brand} value={brand}>{brand}</SelectItem>
                                ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label className="text-sm font-medium text-gray-700 mb-2 block">
                            {t('racket_model')}
                          </Label>
                          <Select
                            value={formData.racket_model}
                            onValueChange={(value) => setFormData({...formData, racket_model: value})}
                            disabled={!formData.racket_brand}
                          >
                            <SelectTrigger>
                                <SelectValue placeholder="בחר דגם" />
                            </SelectTrigger>
                            <SelectContent>
                                {formData.racket_brand && racketData[formData.racket_brand]?.map(model => (
                                    <SelectItem key={model} value={model}>{model}</SelectItem>
                                ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      {/* New String Type & Tension fields */}
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label className="text-sm font-medium text-gray-700 mb-2 block">
                            {t('string_type')}
                          </Label>
                           <Select
                            value={formData.string_type}
                            onValueChange={(value) => setFormData({...formData, string_type: value})}
                          >
                            <SelectTrigger>
                                <SelectValue placeholder="בחר סוג גידים" />
                            </SelectTrigger>
                            <SelectContent>
                                {stringTypes.map(type => (
                                    <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
                                ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label className="text-sm font-medium text-gray-700 mb-2 block">
                            {t('string_tension')}
                          </Label>
                          <Input
                            type="number"
                            value={formData.tension_kg}
                            onChange={(e) => setFormData({...formData, tension_kg: e.target.value})}
                            placeholder="24"
                            min="18"
                            max="30"
                          />
                        </div>
                      </div>

                      {/* Preferred Surfaces */}
                      <div>
                        <Label className="text-sm font-medium text-gray-700 mb-3 block">
                          {t('preferred_surfaces')}
                        </Label>
                        <div className="grid grid-cols-2 gap-3">
                          {['hard', 'clay', 'grass', 'indoor'].map(surface => (
                            <Button
                              key={surface}
                              variant={formData.preferred_surfaces?.includes(surface) ? 'default' : 'outline'}
                              onClick={() => toggleSurface(surface)}
                              className={`h-12 ${formData.preferred_surfaces?.includes(surface) ? 'bg-green-500 hover:bg-green-600' : ''}`}
                            >
                              {t(surface)}
                            </Button>
                          ))}
                        </div>
                      </div>

                      {/* Goals */}
                      <div>
                        <Label className="text-sm font-medium text-gray-700 mb-3 block">
                          {t('goals')}
                        </Label>
                        <div className="grid grid-cols-2 gap-3">
                          {['improve_skills', 'stay_fit', 'compete', 'social', 'fun'].map(goal => (
                            <Button
                              key={goal}
                              variant={formData.goals?.includes(goal) ? 'default' : 'outline'}
                              onClick={() => toggleGoal(goal)}
                              className={`h-16 ${formData.goals?.includes(goal) ? 'bg-blue-500 hover:bg-blue-600' : ''}`}
                            >
                              <div className="text-center">
                                <Star className="w-5 h-5 mx-auto mb-1" />
                                <span className="text-xs">{t(goal)}</span>
                              </div>
                            </Button>
                          ))}
                        </div>
                      </div>

                      {/* Availability and Game Duration */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                          <Label className="text-sm font-medium text-gray-700 mb-3 block">
                            {t('availability')}
                          </Label>
                          <div className="grid grid-cols-2 gap-3">
                            {['flexible', 'mornings', 'afternoons', 'evenings', 'weekends'].map(time => (
                              <Button
                                key={time}
                                variant={formData.availability_hours === time ? 'default' : 'outline'}
                                onClick={() => setFormData({...formData, availability_hours: time})}
                                className={`h-12 ${formData.availability_hours === time ? 'bg-purple-500 hover:bg-purple-600' : ''}`}
                              >
                                <div className="text-center">
                                  <Clock className="w-5 h-5 mx-auto mb-1" />
                                  <span className="text-xs">{t(time)}</span>
                                </div>
                              </Button>
                            ))}
                          </div>
                        </div>

                        <div>
                          <Label className="text-sm font-medium text-gray-700 mb-3 block">
                            {t('preferred_game_duration')}
                          </Label>
                          <div className="grid grid-cols-2 gap-3">
                            {['30min', '1hour', '1.5hours', '2hours'].map(duration => (
                              <Button
                                key={duration}
                                variant={formData.preferred_game_duration === duration ? 'default' : 'outline'}
                                onClick={() => setFormData({...formData, preferred_game_duration: duration})}
                                className={`h-12 ${formData.preferred_game_duration === duration ? 'bg-green-500 hover:bg-green-600' : ''}`}
                              >
                                <span className="text-xs">{t(duration)}</span>
                              </Button>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* כפתורי ניווט */}
                <div className="flex justify-between items-center mt-8 pt-6 border-t">
                  <Button
                    variant="outline"
                    onClick={prevStep}
                    disabled={currentStep === 1}
                    className="flex items-center gap-2"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    {t('back')}
                  </Button>

                  <div className="flex gap-3">
                    {/* כפתור דילוג (רק משלב 2, לדילוג לשלב 3) */}
                    {currentStep > 1 && currentStep < totalSteps && (
                      <Button
                        variant="ghost"
                        onClick={skipStep}
                      >
                        {t('skip_for_now')}
                      </Button>
                    )}

                    {/* כפתור המשך/סיום */}
                    {currentStep < totalSteps ? (
                      <Button
                        onClick={nextStep}
                        disabled={!validateStep(currentStep)}
                        className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 flex items-center gap-2"
                      >
                        {t('continue')}
                        <ArrowRight className="w-4 h-4" />
                      </Button>
                    ) : (
                      <Button
                        onClick={finishOnboarding}
                        disabled={isSubmitting || !validateStep(currentStep)}
                        className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 flex items-center gap-2"
                      >
                        {isSubmitting ? (
                          <motion.div
                            animate={{ rotate: 360 }}
                            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                            className="w-4 h-4 border-2 border-white border-t-transparent rounded-full"
                          />
                        ) : (
                          <Check className="w-4 h-4" />
                        )}
                        {t('finish_setup')}
                      </Button>
                    )}
                  </div>
                </div>

                {/* הודעת שדה חובה */}
                {!validateStep(currentStep) && (
                  <p className="text-red-500 text-sm text-center mt-4">
                    * {t('required_field')}
                  </p>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </AnimatePresence>

        {/* אינדיקטורי שלבים */}
        <div className="flex justify-center gap-3 mt-8">
          {Array.from({ length: totalSteps }, (_, i) => i + 1).map(step => (
            <div
              key={step}
              className={`w-3 h-3 rounded-full transition-all duration-300 ${
                step === currentStep
                  ? 'bg-orange-500 scale-125'
                  : completedSteps.includes(step)
                  ? 'bg-green-500'
                  : 'bg-gray-300'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
