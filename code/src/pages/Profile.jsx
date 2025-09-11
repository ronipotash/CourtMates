
import React, { useState, useEffect, Suspense, useCallback } from "react";
import { User } from "@/api/entities";
import { Racket } from "@/api/entities";
import { Achievement } from "@/api/entities";
import { Friendship } from "@/api/entities"; // Import Friendship entity
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import SkillLevelGuide from "@/components/profile/SkillLevelGuide";
import Achievements from "@/components/profile/Achievements";
import { Link, useLocation } from "react-router-dom"; // Import useLocation for URL parameters
import { createPageUrl } from "@/utils";
import TennisLoader from "@/components/ui/tennis-loader";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import InvitePlayerModal from "@/components/profile/InvitePlayerModal"; // Import the modal
import { toast } from "sonner"; // Fixed import

import {
  Edit,
  Share2, Award, Shield, BarChart, Settings, Star, MapPin,
  UserPlus, Clock, MessageSquare, UserCheck // New icons for friendship and inviting
} from "lucide-react";
import { motion } from "framer-motion";

// Lazy load the PlayerCard component (the 3D card)
const PlayerCard = React.lazy(() => import('@/components/profile/PlayerCard'));

// New component for individual stats
function StatItem({ icon: Icon, label, value, isRTL }) {
  return (
    <div className="flex items-center gap-4 p-4 rounded-lg bg-gray-100 border border-gray-200 shadow-inner">
      <div className="w-12 h-12 flex items-center justify-center bg-orange-100 rounded-full flex-shrink-0">
        <Icon className="w-6 h-6 text-orange-500" />
      </div>
      <div>
        <p className="text-sm font-medium text-gray-600">{label}</p>
        <p className="text-xl font-bold font-heading text-gray-900">{value}</p>
      </div>
    </div>
  );
}

// New component for Stats Tab content
function StatsTab({ user, t, isRTL }) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <StatItem icon={Award} label={t('singles_rating')} value={user?.rating_singles || 1200} isRTL={isRTL} />
        <StatItem icon={Shield} label={t('itn_rating')} value={isRTL ? `רמה ${user?.itn_rating || 'N/A'}` : `${user?.itn_rating || 'N/A'}`} isRTL={isRTL} />
        <StatItem icon={BarChart} label={t('reliability')} value={`${user?.reliability_score || 100}%`} isRTL={isRTL} />
        <StatItem icon={Settings} label={t('years_playing')} value={`${user?.years_playing || 0} ${isRTL ? 'שנים' : 'years'}`} isRTL={isRTL} />
        <StatItem icon={MapPin} label={t('location_city')} value={user?.location_city || t('not_specified')} isRTL={isRTL} />
        <StatItem icon={Share2} label={t('gender')} value={user?.gender ? t(user.gender) : t('not_specified')} isRTL={isRTL} />
      </div>
      <div className="pt-6 border-t border-gray-200">
        <h4 className="text-xl font-semibold text-gray-900 mb-4">{t('about_me_details')}</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-gray-700">
          <div><span className="font-medium text-gray-600">{t('age')}:</span> {user?.age || t('not_specified')}</div>
          <div><span className="font-medium text-gray-600">{t('height')}:</span> {user?.height ? `${user.height} cm` : t('not_specified')}</div>
          <div><span className="font-medium text-gray-600">{t('play_style')}:</span> {user?.play_style ? t(user.play_style) : t('not_specified')}</div>
          <div><span className="font-medium text-gray-600">{t('dominant_hand')}:</span> {user?.dominant_hand ? t(user.dominant_hand) : t('not_specified')}</div>
          <div><span className="font-medium text-gray-600">{t('fitness_level')}:</span> {user?.fitness_level ? t(user.fitness_level) : t('not_specified')}</div>
          <div><span className="font-medium text-gray-600">{t('availability')}:</span> {user?.availability_hours ? t(user.availability_hours) : t('not_specified')}</div>
          <div><span className="font-medium text-gray-600">{t('preferred_game_duration')}:</span> {user?.preferred_game_duration ? t(user.preferred_game_duration) : t('not_specified')}</div>
        </div>
      </div>
      <div className="pt-6 border-t border-gray-200">
        <h4 className="text-xl font-semibold text-gray-900 mb-4">{t('skill_level_guide_title')}</h4>
        <SkillLevelGuide />
      </div>
    </div>
  );
}

// New component for Achievements Tab content
function AchievementsTab({ achievements, t }) {
  return (
    <div className="space-y-4">
      {achievements.length > 0 ? (
        <Achievements achievements={achievements} isRTL={t('locale') === 'he'} />
      ) : (
        <p className="text-gray-600 text-center py-8">{t('no_achievements')}</p>
      )}
    </div>
  );
}

// New component for Rackets Tab content
function RacketsTab({ rackets, t }) {
  return (
    <div className="space-y-4">
      {rackets.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {rackets.map(racket => (
            <div key={racket.id} className="p-4 bg-gray-100 rounded-lg border border-gray-200 shadow-inner flex items-center gap-4">
              <div className="w-10 h-10 flex-shrink-0 bg-orange-100 rounded-full flex items-center justify-center">
                <Settings className="w-5 h-5 text-orange-500" /> {/* Reusing Settings for racket icon */}
              </div>
              <div>
                <Badge className="bg-orange-500 text-white font-semibold mb-1" variant={racket.role === 'primary' ? 'default' : 'secondary'}>{t(racket.role)}</Badge>
                <p className="font-semibold text-gray-900">{racket.brand} {racket.model}</p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-gray-600 text-center py-8">{t('no_rackets')}</p>
      )}
    </div>
  );
}

export default function Profile() {
  const [profileUser, setProfileUser] = useState(null); // The user whose profile is being viewed
  const [currentUser, setCurrentUser] = useState(null); // The currently logged-in user
  const [isOwnProfile, setIsOwnProfile] = useState(false); // Is this the current user's profile?
  const [friendship, setFriendship] = useState(null); // Friendship status between current and profile user
  const [rackets, setRackets] = useState([]);
  const [achievements, setAchievements] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false); // State for invite modal
  const location = useLocation(); // Hook to access URL parameters

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const me = await User.me();
      setCurrentUser(me);

      const params = new URLSearchParams(location.search);
      const profileId = params.get('id'); // Get user ID from URL, if present

      let userToLoadId = profileId || me.id; // If no ID in URL, default to current user's ID
      const userToLoad = await User.get(userToLoadId);
      setProfileUser(userToLoad);
      
      const isOwn = !profileId || profileId === me.id;
      setIsOwnProfile(isOwn);

      // Fetch rackets and achievements for the displayed profile (userToLoad)
      const userRackets = await Racket.filter({ user_id: userToLoad.id });
      setRackets(userRackets);

      try {
        const userAchievements = await Achievement.filter({ user_id: userToLoad.id }, '-date_awarded');
        setAchievements(userAchievements);
      } catch (achievementError) {
        console.warn("Error loading achievements:", achievementError);
        setAchievements([]); // Set empty array if achievements fail to load
      }

      if (!isOwn) {
        // Check friendship status only if viewing someone else's profile
        try {
          const fs = await Friendship.filter({
              $or: [
                  { requester_id: me.id, recipient_id: profileId },
                  { requester_id: profileId, recipient_id: me.id }
              ]
          });
          setFriendship(fs[0] || null); // friendship will be null if no relation found
        } catch (friendshipError) {
          console.warn("Error loading friendship status:", friendshipError);
          setFriendship(null);
        }
      } else {
        setFriendship(null); // Reset friendship state if it's own profile
      }

    } catch (error) {
      console.error("Error loading profile:", error);
      setProfileUser(null); // Clear profile user if an error occurs
    } finally {
      setIsLoading(false);
    }
  }, [location.search]); // Depend on location.search to re-run when URL params change

  useEffect(() => {
    loadData();
  }, [loadData]); // Depend on loadData to re-run when loadData itself changes (due to its dependencies)

  const handleAddFriend = async () => {
      try {
          if (!currentUser || !profileUser) {
              toast.error("משתמש לא מזוהה.");
              return;
          }
          
          // Check if friendship already exists
          if (friendship) {
              toast.error("בקשת חברות כבר קיימת.");
              return;
          }

          await Friendship.create({
              requester_id: currentUser.id,
              recipient_id: profileUser.id,
              status: 'pending' // 'pending', 'accepted', 'rejected'
          });
          
          toast.success(`בקשת החברות נשלחה ל-${profileUser.full_name}`);
          
          loadData(); // Refresh data to update friendship status
      } catch (error) {
          console.error("Error sending friend request:", error);
          toast.error("אירעה שגיאה בשליחת הבקשה. נסה שוב.");
      }
  };

  const handleLogout = async () => {
    try {
      await User.logout();
      toast.success("התנתקת בהצלחה מהמערכת.");
      // Redirect to login or home page after logout.
      // Assuming a global navigation solution or reloading the app.
      window.location.href = '/'; 
    } catch (error) {
      console.error("Error logging out:", error);
      toast.error("אירעה שגיאה בהתנתקות.");
    }
  };

  // Translations function
  const locale = currentUser?.locale || 'he'; // Use currentUser's locale
  const isRTL = locale === 'he';

  const t = (key) => {
    const translations = {
      my_profile: { he: "הפרופיל שלי", en: "My Profile" },
      edit_profile: { he: "ערוך פרופיל", en: "Edit Profile" },
      share_profile: { he: "שתף פרופיל", en: "Share Profile" },
      view_elite_card: { he: "הצג כרטיס יוקרה", en: "View Elite Card" },
      loading_profile: { he: "טוען פרופיל...", en: "Loading Profile..." },
      not_found: { he: "הפרופיל לא נמצא או שאינך מחובר.", en: "Profile not found or you are not logged in." },
      stats: { he: "נתונים", en: "Stats" },
      achievements: { he: "הישגים", en: "Achievements" },
      rackets: { he: "מחבטים", en: "Rackets" },
      singles_rating: { he: "דירוג יחידים", en: "Singles Rating" },
      itn_rating: { he: "רמת משחק (ITN)", en: "Skill Level (ITN)" },
      reliability: { he: "אמינות", en: "Reliability" },
      years_playing: { he: "שנות משחק", en: "Years Playing" },
      location_city: { he: "עיר מגורים", en: "City" },
      about_me_details: { he: "פרטים אישיים", en: "Personal Details" },
      age: { he: "גיל", en: "Age" },
      gender: { he: "מין", en: "Gender" },
      height: { he: "גובה", en: "Height" },
      play_style: { he: "סגנון משחק", en: "Play Style" },
      dominant_hand: { he: "יד דומיננטית", en: "Dominant Hand" },
      fitness_level: { he: "רמת כושר", en: "Fitness Level" },
      availability: { he: "זמינות", en: "Availability" },
      preferred_game_duration: { he: "משך משחק מועדף", en: "Preferred Game Duration" },
      skill_level_guide_title: { he: "מדריך רמת משחק (ITN)", en: "Skill Level Guide (ITN)" },
      no_achievements: { he: "אין הישגים להצגה כרגע.", en: "No achievements to display yet." },
      no_rackets: { he: "אין מחבטים רשומים.", en: "No rackets registered yet." },
      primary: { he: "ראשי", en: "Primary" },
      secondary: { he: "משני", en: "Secondary" },
      not_specified: { he: "לא צוין", en: "Not specified" },
      male: { he: "זכר", en: "Male" },
      female: { he: "נקבה", en: "Female" },
      baseline: { he: "קו בסיס", en: "Baseline" },
      serve_volley: { he: "הגשה ורשת", en: "Serve & Volley" },
      all_court: { he: "כל המגרש", en: "All Court" },
      right: { he: "ימין", en: "Right" },
      left: { he: "שמאל", en: "Left" },
      beginner: { he: "מתחיל", en: "Beginner" }, // fitness level
      intermediate: { he: "בינוני", en: "Intermediate" }, // fitness level
      advanced: { he: "מתקדם", en: "Advanced" }, // fitness level
      athlete: { he: "אתלט", en: "Athlete" }, // fitness level
      flexible: { he: "גמיש", en: "Flexible" }, // availability/duration
      mornings: { he: "בקרים", en: "Mornings" },
      afternoons: { he: "אחה״צ", en: "Afternoons" },
      evenings: { he: "ערבים", en: "Evenings" },
      weekends: { he: "סופ״ש", en: "Weekends" },
      "30min": { he: "30 דקות", en: "30 minutes" },
      "1hour": { he: "שעה", en: "1 hour" },
      "1.5hours": { he: "שעה וחצי", en: "1.5 hours" },
      "2hours": { he: "שעתיים", en: "2 hours" },
      locale: { he: "he", en: "en" }, // To pass locale to sub-components if needed
      // New translations
      add_friend: { he: "הוסף חבר", en: "Add Friend" },
      request_sent: { he: "בקשה נשלחה", en: "Request Sent" },
      friends: { he: "חברים", en: "Friends" },
      invite_to_match: { he: "הזמן למשחק", en: "Invite to Match" },
      my_friends: { he: "החברים שלי", en: "My Friends" },
      pending_request_from_them: { he: "ממתין לאישור מהם", en: "Pending their approval" }
    };
    return translations[key]?.[locale] || key;
  };

  if (isLoading) {
    return <TennisLoader message={t('loading_profile')} />;
  }

  if (!profileUser) {
    return <div className="text-center p-8 text-gray-500">{t('not_found')}</div>;
  }

  // Define lighter theme colors for better visibility
  const lightCardClass = "bg-white text-gray-900 border border-gray-200 shadow-lg";
  const btnPrimaryClass = "bg-gradient-to-br from-orange-500 to-amber-600 text-white shadow-md hover:from-orange-600 hover:to-amber-700";
  const btnOutlineClass = "border-orange-500 text-orange-600 hover:bg-orange-50";
  const tabsListClass = "bg-gray-50 border border-gray-200 rounded-lg p-1";
  const tabsTriggerClass = "data-[state=active]:bg-orange-500 data-[state=active]:text-white data-[state=active]:shadow-md rounded-md px-4 py-2 text-gray-700 hover:text-orange-600 transition-colors duration-200";

  const renderActionButtons = () => {
    if (isOwnProfile) {
      return (
        <>
          <Link to={createPageUrl("EditProfile")}>
            <Button className={`w-full h-12 text-lg ${btnPrimaryClass}`}>
              <Edit className={`w-5 h-5 ${isRTL ? 'ml-3' : 'mr-3'}`} />
              {t('edit_profile')}
            </Button>
          </Link>
          <Link to={createPageUrl("Friends")}>
             <Button variant="outline" className={`w-full h-12 text-lg ${btnOutlineClass}`}>
                <UserPlus className={`w-5 h-5 ${isRTL ? 'ml-3' : 'mr-3'}`}/>
                {t('my_friends')}
             </Button>
          </Link>
          <Link to={createPageUrl("PlayerCard")}>
            <Button variant="outline" className={`w-full h-12 text-lg ${btnOutlineClass}`}>
              <Star className={`w-5 h-5 ${isRTL ? 'ml-3' : 'mr-3'}`} />
              {t('view_elite_card')}
            </Button>
          </Link>
          <Button 
            variant="outline" 
            className={`w-full h-12 text-lg border-red-500 text-red-600 hover:bg-red-50`}
            onClick={handleLogout}
          >
            <Share2 className={`w-5 h-5 ${isRTL ? 'ml-3' : 'mr-3'}`} />
            התנתק מהמערכת
          </Button>
        </>
      );
    }

    // Viewing someone else's profile
    if (friendship) {
      if (friendship.status === 'accepted') {
        return (
          <>
            <Button className={`w-full h-12 text-lg ${btnPrimaryClass}`} onClick={() => setIsInviteModalOpen(true)}>
              <MessageSquare className={`w-5 h-5 ${isRTL ? 'ml-3' : 'mr-3'}`} />
              {t('invite_to_match')}
            </Button>
            <Button disabled variant="outline" className={`w-full h-12 text-lg ${btnOutlineClass} cursor-not-allowed opacity-60`}>
              <UserCheck className={`w-5 h-5 ${isRTL ? 'ml-3' : 'mr-3'}`} />
              {t('friends')}
            </Button>
          </>
        );
      } else if (friendship.status === 'pending') {
        // Determine if the current user sent the request or received it
        const isRequester = friendship.requester_id === currentUser.id;
        const buttonText = isRequester ? t('request_sent') : t('pending_request_from_them');
        return (
          <Button disabled variant="outline" className={`w-full h-12 text-lg ${btnOutlineClass} cursor-not-allowed opacity-60`}>
            <Clock className={`w-5 h-5 ${isRTL ? 'ml-3' : 'mr-3'}`} />
            {buttonText}
          </Button>
        );
      }
    }
    
    // No friendship exists yet or status is rejected (user can try again)
    return (
      <Button className={`w-full h-12 text-lg ${btnPrimaryClass}`} onClick={handleAddFriend}>
        <UserPlus className={`w-5 h-5 ${isRTL ? 'ml-3' : 'mr-3'}`} />
        {t('add_friend')}
      </Button>
    );
  };

  return (
    <div className={`min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50 text-gray-900 p-4 md:p-8 ${isRTL ? 'rtl' : 'ltr'}`} dir={isRTL ? 'rtl' : 'ltr'}>
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column - Player Card & Actions */}
        <div className="lg:col-span-1 space-y-8">
          {/* Player Card (3D component) */}
          <motion.div
            initial={{ opacity: 0, y: 20, rotateY: isRTL ? 30 : -30 }}
            animate={{ opacity: 1, y: 0, rotateY: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            <Suspense fallback={<div className={`h-96 ${lightCardClass} rounded-2xl flex items-center justify-center text-xl font-bold`}>{t('loading_profile')}...</div>}>
              <PlayerCard user={profileUser} rackets={rackets} />
            </Suspense>
          </motion.div>

          {/* Action Buttons */}
          <div className="space-y-4">
             {renderActionButtons()}
          </div>
        </div>

        {/* Right Column - Profile Details */}
        <div className="lg:col-span-2 space-y-8">
          {/* User Info Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className={`${lightCardClass} p-8 rounded-2xl`}
          >
            <div className="flex flex-col md:flex-row items-center gap-6">
              <div className="relative">
                <img
                  src={profileUser.profile_image || 'https://via.placeholder.com/150/CCCCCC/666666?text=PROFILE'}
                  alt={profileUser.full_name}
                  className="w-32 h-32 object-cover rounded-full border-4 border-orange-400 shadow-lg"
                />
                {/* Elite Badge */}
                <div className="absolute -bottom-2 -right-2 bg-gradient-to-br from-orange-500 to-amber-600 p-2 rounded-full border-4 border-white shadow-md">
                  <Star className="w-6 h-6 text-white fill-white" />
                </div>
              </div>
              <div className={isRTL ? 'text-right' : 'text-left'}>
                <h1 className="text-4xl font-heading font-bold text-gray-900">{profileUser.full_name}</h1>
                <div className="flex items-center gap-2 mt-2 text-gray-600">
                  <MapPin className="w-5 h-5 text-orange-500" />
                  <span>{profileUser.location_city || t('not_specified')}</span>
                </div>
                <p className="mt-4 text-gray-700 max-w-lg">{profileUser.bio || t('not_specified')}</p>
              </div>
            </div>
          </motion.div>

          {/* Tabs for Details */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <Tabs defaultValue="stats" className="w-full">
              <TabsList className={`grid w-full grid-cols-3 ${tabsListClass}`}>
                <TabsTrigger value="stats" className={tabsTriggerClass}>{t('stats')}</TabsTrigger>
                <TabsTrigger value="achievements" className={tabsTriggerClass}>{t('achievements')}</TabsTrigger>
                <TabsTrigger value="rackets" className={tabsTriggerClass}>{t('rackets')}</TabsTrigger>
              </TabsList>
              <div className={`mt-4 ${lightCardClass} p-6 rounded-xl`}>
                <TabsContent value="stats">
                  <StatsTab user={profileUser} t={t} isRTL={isRTL} />
                </TabsContent>
                <TabsContent value="achievements">
                  <AchievementsTab achievements={achievements} t={t} />
                </TabsContent>
                <TabsContent value="rackets">
                  <RacketsTab rackets={rackets} t={t} />
                </TabsContent>
              </div>
            </Tabs>
          </motion.div>
        </div>
      </div>
      {/* Invite Player Modal */}
      {!isOwnProfile && isInviteModalOpen && (
          <InvitePlayerModal
              currentUser={currentUser}
              opponent={profileUser}
              isOpen={isInviteModalOpen}
              onOpenChange={setIsInviteModalOpen}
              isRTL={isRTL}
          />
      )}
    </div>
  );
}
