
import React, { useState, useEffect, useCallback } from "react";
import { User } from "@/api/entities";
import { GameRequest } from "@/api/entities";
import { Match } from "@/api/entities";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { motion, AnimatePresence } from "framer-motion";
import { Zap, Clock, MapPin, Users, Target, Sparkles } from "lucide-react";
import { toast } from "sonner";

export default function QuickMatch({ themeColors }) {
  const [user, setUser] = useState(null);
  const [quickMatches, setQuickMatches] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [preferences, setPreferences] = useState({
    sport: 'tennis',
    skill_range: 2, // ±2 levels from user's level
    max_distance: 'same_city',
    time_preference: 'today'
  });

  const calculateCompatibility = useCallback((user, creator, request) => {
    let score = 0;
    
    // Skill level compatibility
    if (user.itn_rating && creator.itn_rating) {
      const skillDiff = Math.abs(user.itn_rating - creator.itn_rating);
      score += Math.max(0, 40 - skillDiff * 8); // Max 40 points
    }
    
    // Same city bonus
    if (user.location_city === creator.location_city) {
      score += 20;
    }
    
    // Sport preference
    if (user.sports?.includes(request.sport_type) || preferences.sport === request.sport_type) {
      score += 15;
    }
    
    // Playing style compatibility
    if (user.play_style === creator.play_style) {
      score += 10;
    }
    
    // Game duration preference
    if (user.preferred_game_duration === creator.preferred_game_duration) {
      score += 10;
    }
    
    // Reliability bonus
    if (creator.reliability_score >= 90) {
      score += 5;
    }
    
    return Math.min(100, Math.max(0, score));
  }, [preferences.sport]);

  const calculateUrgency = useCallback((request) => {
    const gameTime = new Date(request.game_time);
    const now = new Date();
    const hoursUntilGame = (gameTime - now) / (1000 * 60 * 60);
    
    if (hoursUntilGame <= 2) return 30; // Very urgent
    if (hoursUntilGame <= 6) return 20; // Urgent
    if (hoursUntilGame <= 24) return 10; // Somewhat urgent
    return 0;
  }, []);

  const findQuickMatches = useCallback(async (userData) => {
    try {
      // Get open game requests that match user preferences
      const allRequests = await GameRequest.filter({ status: 'open' }, '-created_date');
      
      const filteredRequests = allRequests.filter(request => {
        // Exclude user's own requests
        if (request.creator_id === userData.id) return false;
        
        // Sport type match
        if (preferences.sport !== 'all' && request.sport_type !== preferences.sport) return false;
        
        // Location match
        if (preferences.max_distance === 'same_city' && request.location_city !== userData.location_city) return false;
        
        // Time preference (simplified - could be enhanced)
        const requestTime = new Date(request.game_time);
        const now = new Date();
        const todayEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59);
        
        if (preferences.time_preference === 'today' && requestTime > todayEnd) return false;
        if (preferences.time_preference === 'this_week' && requestTime > new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)) return false;
        
        return true;
      });

      // Get creator details and calculate compatibility
      const matches = [];
      for (const request of filteredRequests) {
        try {
          const creator = await User.read(request.creator_id);
          const compatibility = calculateCompatibility(userData, creator, request);
          
          matches.push({
            ...request,
            creator,
            compatibility,
            urgency: calculateUrgency(request),
            recommended: compatibility >= 70
          });
        } catch (err) {
          console.warn(`Could not load creator for request ${request.id}`);
        }
      }
      
      // Sort by compatibility and urgency
      return matches.sort((a, b) => {
        if (a.recommended && !b.recommended) return -1;
        if (!a.recommended && b.recommended) return 1;
        return (b.compatibility + b.urgency) - (a.compatibility + a.urgency);
      });
      
    } catch (error) {
      console.error("Error finding quick matches:", error);
      return [];
    }
  }, [preferences, calculateCompatibility, calculateUrgency]);

  const loadData = useCallback(async () => {
    try {
      const userData = await User.me();
      setUser(userData);
      
      // Find quick matches based on preferences
      const matches = await findQuickMatches(userData);
      setQuickMatches(matches);
      
    } catch (error) {
      console.error("Error loading quick matches:", error);
      toast.error("שגיאה בטעינת המשחקים המהירים");
    } finally {
      setIsLoading(false);
    }
  }, [findQuickMatches]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleAcceptMatch = async (match) => {
    try {
      // Create the match
      await Match.create({
        player1_id: match.creator_id,
        player2_id: user.id,
        sport_type: match.sport_type,
        match_type: match.match_type,
        status: 'accepted',
        compatibility_score: match.compatibility
      });

      // Update game request status
      await GameRequest.update(match.id, { status: 'matched' });
      
      toast.success(`המשחק עם ${match.creator.full_name} אושר!`, {
        description: `${new Date(match.game_time).toLocaleString('he-IL')} • ${match.location_city}`
      });
      
      // Refresh matches
      loadData();
      
    } catch (error) {
      console.error("Error accepting match:", error);
      toast.error("שגיאה באישור המשחק");
    }
  };

  const isRTL = user?.locale === 'he';

  const t = (key) => {
    const translations = {
      quick_match: { he: "משחק מהיר", en: "Quick Match" },
      find_instant_games: { he: "מצא משחקים מיידיים", en: "Find Instant Games" },
      sport_type: { he: "סוג ספורט", en: "Sport Type" },
      skill_range: { he: "טווח מיומנות", en: "Skill Range" },
      location: { he: "מיקום", en: "Location" },
      time_preference: { he: "העדפת זמן", en: "Time Preference" },
      all_sports: { he: "כל הספורטים", en: "All Sports" },
      same_city: { he: "אותה עיר", en: "Same City" },
      nearby_cities: { he: "ערים סמוכות", en: "Nearby Cities" },
      today: { he: "היום", en: "Today" },
      this_week: { he: "השבוע", en: "This Week" },
      recommended: { he: "מומלץ", en: "Recommended" },
      urgent: { he: "דחוף", en: "Urgent" },
      high_compatibility: { he: "תאימות גבוהה", en: "High Compatibility" },
      accept_match: { he: "קבל משחק", en: "Accept Match" },
      no_matches: { he: "אין משחקים מהירים זמינים", en: "No quick matches available" },
      compatibility: { he: "תאימות", en: "Compatibility" }
    };
    return translations[key]?.[isRTL ? 'he' : 'en'] || key;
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
    <div className="min-h-screen p-4 md:p-8" dir={isRTL ? 'rtl' : 'ltr'}>
      <div className="max-w-6xl mx-auto space-y-6">
        
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <h1 className="text-4xl font-heading font-bold mb-2 flex items-center justify-center gap-3">
            <Zap className="w-8 h-8 text-yellow-500" />
            {t('quick_match')}
          </h1>
          <p className="text-lg text-gray-600">{t('find_instant_games')}</p>
        </motion.div>

        {/* Preferences Filter */}
        <Card className="p-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="w-5 h-5" />
              העדפות חיפוש
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">{t('sport_type')}</label>
              <Select 
                value={preferences.sport} 
                onValueChange={(v) => setPreferences({...preferences, sport: v})}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t('all_sports')}</SelectItem>
                  <SelectItem value="tennis">טניס</SelectItem>
                  <SelectItem value="padel">פאדל</SelectItem>
                  <SelectItem value="pickleball">פיקלבול</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">{t('skill_range')}</label>
              <Select 
                value={preferences.skill_range.toString()} 
                onValueChange={(v) => setPreferences({...preferences, skill_range: parseInt(v)})}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">±1 רמות</SelectItem>
                  <SelectItem value="2">±2 רמות</SelectItem>
                  <SelectItem value="3">±3 רמות</SelectItem>
                  <SelectItem value="99">כל הרמות</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">{t('location')}</label>
              <Select 
                value={preferences.max_distance} 
                onValueChange={(v) => setPreferences({...preferences, max_distance: v})}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="same_city">{t('same_city')}</SelectItem>
                  <SelectItem value="nearby">{t('nearby_cities')}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">{t('time_preference')}</label>
              <Select 
                value={preferences.time_preference} 
                onValueChange={(v) => setPreferences({...preferences, time_preference: v})}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="today">{t('today')}</SelectItem>
                  <SelectItem value="this_week">{t('this_week')}</SelectItem>
                  <SelectItem value="anytime">כל זמן</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Quick Matches */}
        <div className="space-y-4">
          <AnimatePresence>
            {quickMatches.length > 0 ? (
              quickMatches.map((match, index) => (
                <motion.div
                  key={match.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card className={`p-6 hover:shadow-lg transition-shadow ${match.recommended ? 'ring-2 ring-green-200 bg-green-50' : ''}`}>
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-4 mb-4">
                          <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-orange-200">
                            {match.creator.profile_image ? (
                              <img 
                                src={match.creator.profile_image} 
                                alt={match.creator.full_name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full bg-orange-100 flex items-center justify-center">
                                <Users className="w-8 h-8 text-orange-500" />
                              </div>
                            )}
                          </div>
                          
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className="font-bold text-xl">{match.creator.full_name}</h3>
                              {match.recommended && (
                                <Badge className="bg-green-500 text-white">
                                  <Sparkles className="w-3 h-3 mr-1" />
                                  {t('recommended')}
                                </Badge>
                              )}
                              {match.urgency > 20 && (
                                <Badge variant="destructive">
                                  <Clock className="w-3 h-3 mr-1" />
                                  {t('urgent')}
                                </Badge>
                              )}
                            </div>
                            
                            <div className="flex items-center gap-4 text-gray-600 mb-2">
                              <div className="flex items-center gap-1">
                                <MapPin className="w-4 h-4" />
                                <span>{match.location_city}</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <Clock className="w-4 h-4" />
                                <span>{new Date(match.game_time).toLocaleDateString('he-IL')} • {new Date(match.game_time).toLocaleTimeString('he-IL', {hour: '2-digit', minute: '2-digit'})}</span>
                              </div>
                            </div>
                            
                            <div className="flex items-center gap-2">
                              <Badge variant="secondary">{match.sport_type}</Badge>
                              <Badge variant="secondary">{match.match_type}</Badge>
                              <Badge variant="secondary">{match.duration_minutes} דקות</Badge>
                              <Badge className="bg-blue-100 text-blue-800">
                                {t('compatibility')}: {match.compatibility}%
                              </Badge>
                            </div>
                          </div>
                        </div>
                        
                        {match.notes && (
                          <p className="text-gray-600 text-sm mb-4 bg-gray-50 p-3 rounded-lg">
                            "{match.notes}"
                          </p>
                        )}
                      </div>
                      
                      <div className="ml-6">
                        <Button
                          onClick={() => handleAcceptMatch(match)}
                          size="lg"
                          className="bg-green-500 hover:bg-green-600 text-white"
                        >
                          <Zap className="w-5 h-5 mr-2" />
                          {t('accept_match')}
                        </Button>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              ))
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-12 text-gray-500"
              >
                <Target className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                <h3 className="text-xl font-bold mb-2">{t('no_matches')}</h3>
                <p>נסה לשנות את הגדרות החיפוש או לחזור מאוחר יותר</p>
                <Button onClick={loadData} className="mt-4" variant="outline">
                  רענן חיפוש
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
