
import React, { useState, useEffect, useCallback } from "react";
import { User } from "@/api/entities";
import { GameRequest } from "@/api/entities";
import { Match } from "@/api/entities";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Heart, X, MapPin, Trophy, Clock, Zap, 
  Filter, Search, Users, Target, Sparkles
} from "lucide-react";
import { toast } from "sonner";

export default function PlayerMatcher({ themeColors }) {
  const [user, setUser] = useState(null);
  const [players, setPlayers] = useState([]);
  const [gameRequests, setGameRequests] = useState([]);
  const [currentPlayerIndex, setCurrentPlayerIndex] = useState(0);
  const [matches, setMatches] = useState([]);
  const [view, setView] = useState('swipe'); // 'swipe', 'browse', 'requests'
  const [filters, setFilters] = useState({
    sport: 'all',
    skill: 'all',
    city: 'all',
    time: 'all'
  });
  const [isLoading, setIsLoading] = useState(true);

  const calculateCompatibility = useCallback((user1, user2) => {
    let score = 0;
    
    // Skill level compatibility (closer = better)
    if (user1.itn_rating && user2.itn_rating) {
      const skillDiff = Math.abs(user1.itn_rating - user2.itn_rating);
      score += Math.max(0, 30 - skillDiff * 5); // Max 30 points
    }
    
    // Same city
    if (user1.location_city === user2.location_city) {
      score += 25;
    }
    
    // Same preferred surfaces
    const user1Surfaces = user1.preferred_surfaces || [];
    const user2Surfaces = user2.preferred_surfaces || [];
    const commonSurfaces = user1Surfaces.filter(s => user2Surfaces.includes(s));
    score += commonSurfaces.length * 10;
    
    // Similar availability
    if (user1.availability_hours === user2.availability_hours) {
      score += 15;
    }
    
    // Similar game duration preference
    if (user1.preferred_game_duration === user2.preferred_game_duration) {
      score += 10;
    }
    
    return Math.min(100, score);
  }, []);

  const loadData = useCallback(async () => {
    try {
      const userData = await User.me();
      setUser(userData);
      
      // Load potential players (exclude current user)
      const allUsers = await User.list('-created_date', 50);
      const potentialPlayers = allUsers.filter(u => u.id !== userData.id && u.is_available);
      
      // Calculate compatibility and sort
      const playersWithCompatibility = potentialPlayers.map(player => ({
        ...player,
        compatibility: calculateCompatibility(userData, player)
      })).sort((a, b) => b.compatibility - a.compatibility);
      
      setPlayers(playersWithCompatibility);
      
      // Load open game requests
      const requests = await GameRequest.filter({ status: 'open' }, '-created_date');
      setGameRequests(requests);
      
      // Load user's matches
      const userMatches = await Match.filter({
        $or: [
          { player1_id: userData.id },
          { player2_id: userData.id }
        ]
      }, '-created_date');
      setMatches(userMatches);
      
    } catch (error) {
      console.error("Error loading data:", error);
      toast.error("שגיאה בטעינת הנתונים");
    } finally {
      setIsLoading(false);
    }
  }, [calculateCompatibility]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSwipe = async (direction, player) => {
    if (direction === 'right') {
      // Like - create potential match
      try {
        await Match.create({
          player1_id: user.id,
          player2_id: player.id,
          status: 'pending',
          match_type: 'singles',
          sport_type: 'tennis',
          compatibility_score: player.compatibility,
          match_reason: `גילוי אוטומטי - תואמים ב-${player.compatibility}%`
        });
        
        toast.success(`נשלחה הזמנה ל-${player.full_name}!`);
      } catch (error) {
        console.error("Error creating match:", error);
        toast.error("שגיאה ביצירת ההזמנה");
      }
    }
    
    // Move to next player
    setCurrentPlayerIndex(prev => prev + 1);
  };

  const handleAcceptGameRequest = async (request) => {
    try {
      await Match.create({
        player1_id: request.creator_id,
        player2_id: user.id,
        sport_type: request.sport_type,
        match_type: request.match_type,
        status: 'accepted'
      });
      
      await GameRequest.update(request.id, { status: 'matched' });
      toast.success("המשחק אושר בהצלחה!");
      loadData(); // Refresh data
      
    } catch (error) {
      console.error("Error accepting game:", error);
      toast.error("שגיאה באישור המשחק");
    }
  };

  const filteredPlayers = players.filter(player => {
    if (filters.sport !== 'all' && !player.sports?.includes(filters.sport)) return false;
    if (filters.skill !== 'all' && Math.abs(player.itn_rating - parseInt(filters.skill)) > 2) return false;
    if (filters.city !== 'all' && player.location_city !== filters.city) return false;
    return true;
  });

  const currentPlayer = filteredPlayers[currentPlayerIndex];
  const isRTL = user?.locale === 'he';

  const t = (key) => {
    const translations = {
      player_matcher: { he: "מחבר שחקנים", en: "Player Matcher" },
      swipe_mode: { he: "מצב גלילה", en: "Swipe Mode" },
      browse_mode: { he: "מצב דפדוף", en: "Browse Mode" },
      game_requests: { he: "בקשות משחק", en: "Game Requests" },
      compatibility: { he: "תאימות", en: "Compatibility" },
      no_more_players: { he: "אין עוד שחקנים זמינים", en: "No more players available" },
      like_player: { he: "לייק", en: "Like" },
      pass_player: { he: "דלג", en: "Pass" },
      level: { he: "רמה", en: "Level" },
      years_playing: { he: "שנות משחק", en: "Years Playing" },
      accept_game: { he: "קבל משחק", en: "Accept Game" },
      perfect_match: { he: "התאמה מושלמת!", en: "Perfect Match!" },
      great_match: { he: "התאמה מעולה!", en: "Great Match!" },
      good_match: { he: "התאמה טובה", en: "Good Match" },
      potential_match: { he: "התאמה פוטנציאלית", en: "Potential Match" }
    };
    return translations[key]?.[isRTL ? 'he' : 'en'] || key;
  };

  const getCompatibilityLabel = (score) => {
    if (score >= 80) return { label: t('perfect_match'), color: 'bg-green-500' };
    if (score >= 65) return { label: t('great_match'), color: 'bg-blue-500' };
    if (score >= 50) return { label: t('good_match'), color: 'bg-yellow-500' };
    return { label: t('potential_match'), color: 'bg-gray-500' };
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
      <div className="max-w-4xl mx-auto space-y-6">
        
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <h1 className="text-4xl font-heading font-bold mb-2 flex items-center justify-center gap-3">
            <Sparkles className="w-8 h-8 text-orange-500" />
            {t('player_matcher')}
          </h1>
          <p className="text-lg text-gray-600">מצא את השותף המושלם למשחק הבא שלך</p>
        </motion.div>

        {/* Tabs Navigation */}
        <Tabs value={view} onValueChange={setView} className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-6">
            <TabsTrigger value="swipe" className="flex items-center gap-2">
              <Heart className="w-4 h-4" />
              {t('swipe_mode')}
            </TabsTrigger>
            <TabsTrigger value="browse" className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              {t('browse_mode')}
            </TabsTrigger>
            <TabsTrigger value="requests" className="flex items-center gap-2">
              <Target className="w-4 h-4" />
              {t('game_requests')}
            </TabsTrigger>
          </TabsList>

          {/* Swipe Mode */}
          <TabsContent value="swipe" className="space-y-6">
            <div className="flex justify-center">
              <div className="w-full max-w-md">
                <AnimatePresence mode="wait">
                  {currentPlayer ? (
                    <motion.div
                      key={currentPlayer.id}
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.8, opacity: 0, x: -100 }}
                      drag="x"
                      dragConstraints={{ left: 0, right: 0 }}
                      onDragEnd={(event, info) => {
                        if (info.offset.x > 100) {
                          handleSwipe('right', currentPlayer);
                        } else if (info.offset.x < -100) {
                          handleSwipe('left', currentPlayer);
                        }
                      }}
                      className="relative"
                    >
                      <Card className="overflow-hidden shadow-xl border-2 border-orange-200">
                        {/* Player Image */}
                        <div className="h-80 relative overflow-hidden">
                          <img
                            src={currentPlayer.profile_image || 'https://via.placeholder.com/400x300/CCCCCC/666666?text=PLAYER'}
                            alt={currentPlayer.full_name}
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                          
                          {/* Compatibility Badge */}
                          <div className={`absolute top-4 right-4 px-3 py-2 rounded-full text-white text-sm font-bold ${getCompatibilityLabel(currentPlayer.compatibility).color}`}>
                            {currentPlayer.compatibility}% {t('compatibility')}
                          </div>
                          
                          {/* Player Name */}
                          <div className="absolute bottom-4 left-4 text-white">
                            <h3 className="text-2xl font-bold">{currentPlayer.full_name}</h3>
                            <div className="flex items-center gap-2 mt-1">
                              <MapPin className="w-4 h-4" />
                              <span>{currentPlayer.location_city}</span>
                            </div>
                          </div>
                        </div>
                        
                        {/* Player Details */}
                        <CardContent className="p-6">
                          <div className="grid grid-cols-2 gap-4 mb-4">
                            <div className="text-center">
                              <Trophy className="w-6 h-6 mx-auto text-orange-500 mb-1" />
                              <div className="text-sm text-gray-600">{t('level')}</div>
                              <div className="font-bold">{currentPlayer.itn_rating}</div>
                            </div>
                            <div className="text-center">
                              <Clock className="w-6 h-6 mx-auto text-orange-500 mb-1" />
                              <div className="text-sm text-gray-600">{t('years_playing')}</div>
                              <div className="font-bold">{currentPlayer.years_playing || 'N/A'}</div>
                            </div>
                          </div>
                          
                          {currentPlayer.bio && (
                            <p className="text-gray-600 text-sm mb-4">{currentPlayer.bio}</p>
                          )}
                          
                          <div className="flex items-center gap-2 flex-wrap">
                            {currentPlayer.preferred_surfaces?.map(surface => (
                              <Badge key={surface} variant="secondary" className="text-xs">
                                {surface}
                              </Badge>
                            ))}
                          </div>
                        </CardContent>
                      </Card>
                      
                      {/* Action Buttons */}
                      <div className="flex justify-center gap-4 mt-6">
                        <Button
                          size="lg"
                          variant="outline"
                          onClick={() => handleSwipe('left', currentPlayer)}
                          className="w-16 h-16 rounded-full border-red-300 hover:bg-red-50 hover:border-red-400"
                        >
                          <X className="w-8 h-8 text-red-500" />
                        </Button>
                        <Button
                          size="lg"
                          onClick={() => handleSwipe('right', currentPlayer)}
                          className="w-16 h-16 rounded-full bg-green-500 hover:bg-green-600 text-white"
                        >
                          <Heart className="w-8 h-8" />
                        </Button>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="text-center py-12"
                    >
                      <div className="text-6xl mb-4">🎾</div>
                      <h3 className="text-xl font-bold text-gray-700 mb-2">
                        {t('no_more_players')}
                      </h3>
                      <p className="text-gray-500">נראה שסקרת את כל השחקנים הזמינים!</p>
                      <Button 
                        onClick={() => {setCurrentPlayerIndex(0); loadData();}} 
                        className="mt-4"
                      >
                        רענן רשימה
                      </Button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </TabsContent>

          {/* Browse Mode */}
          <TabsContent value="browse" className="space-y-6">
            {/* Filters */}
            <Card className="p-4">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Select value={filters.sport} onValueChange={(v) => setFilters({...filters, sport: v})}>
                  <SelectTrigger>
                    <SelectValue placeholder="כל הספורטים" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">כל הספורטים</SelectItem>
                    <SelectItem value="tennis">טניס</SelectItem>
                    <SelectItem value="padel">פאדל</SelectItem>
                    <SelectItem value="pickleball">פיקלבול</SelectItem>
                  </SelectContent>
                </Select>
                
                <Select value={filters.skill} onValueChange={(v) => setFilters({...filters, skill: v})}>
                  <SelectTrigger>
                    <SelectValue placeholder="כל הרמות" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">כל הרמות</SelectItem>
                    {Array.from({length: 10}, (_, i) => i + 1).map(level => (
                      <SelectItem key={level} value={level.toString()}>רמה {level}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                
                <Select value={filters.city} onValueChange={(v) => setFilters({...filters, city: v})}>
                  <SelectTrigger>
                    <SelectValue placeholder="כל הערים" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">כל הערים</SelectItem>
                    {[...new Set(players.map(p => p.location_city))].filter(Boolean).map(city => (
                      <SelectItem key={city} value={city}>{city}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                
                <Button onClick={loadData} variant="outline">
                  <Search className="w-4 h-4 mr-2" />
                  חפש
                </Button>
              </div>
            </Card>
            
            {/* Players Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredPlayers.slice(0, 12).map((player, index) => (
                <motion.div
                  key={player.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card className="overflow-hidden hover:shadow-lg transition-shadow">
                    <div className="h-48 relative overflow-hidden">
                      <img
                        src={player.profile_image || 'https://via.placeholder.com/300x200/CCCCCC/666666?text=PLAYER'}
                        alt={player.full_name}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                      <div className={`absolute top-2 right-2 px-2 py-1 rounded-full text-white text-xs font-bold ${getCompatibilityLabel(player.compatibility).color}`}>
                        {player.compatibility}%
                      </div>
                      <div className="absolute bottom-2 left-2 text-white">
                        <h4 className="font-bold">{player.full_name}</h4>
                        <div className="flex items-center gap-1 text-xs">
                          <MapPin className="w-3 h-3" />
                          <span>{player.location_city}</span>
                        </div>
                      </div>
                    </div>
                    
                    <CardContent className="p-4">
                      <div className="flex justify-between items-center mb-3">
                        <div className="flex items-center gap-2">
                          <Trophy className="w-4 h-4 text-orange-500" />
                          <span className="text-sm">רמה {player.itn_rating}</span>
                        </div>
                        <Badge variant="secondary" className="text-xs">
                          {player.years_playing || 0} שנים
                        </Badge>
                      </div>
                      
                      <Button
                        onClick={() => handleSwipe('right', player)}
                        className="w-full bg-orange-500 hover:bg-orange-600"
                      >
                        <Heart className="w-4 h-4 mr-2" />
                        שלח הזמנה
                      </Button>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </TabsContent>

          {/* Game Requests */}
          <TabsContent value="requests" className="space-y-6">
            <div className="space-y-4">
              {gameRequests.length > 0 ? (
                gameRequests.map((request, index) => (
                  <motion.div
                    key={request.id}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Card className="p-6 hover:shadow-lg transition-shadow">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-4 mb-3">
                            <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                              <Users className="w-6 h-6 text-orange-500" />
                            </div>
                            <div>
                              <h4 className="font-bold text-lg">{request.sport_type} - {request.match_type}</h4>
                              <div className="flex items-center gap-2 text-gray-600">
                                <MapPin className="w-4 h-4" />
                                <span>{request.location_city}</span>
                                {request.court_name && <span>• {request.court_name}</span>}
                              </div>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
                            <div className="flex items-center gap-1">
                              <Clock className="w-4 h-4" />
                              <span>{new Date(request.game_time).toLocaleDateString('he-IL')} • {new Date(request.game_time).toLocaleTimeString('he-IL', {hour: '2-digit', minute: '2-digit'})}</span>
                            </div>
                            <Badge variant="outline">{request.duration_minutes} דקות</Badge>
                          </div>
                          
                          {request.notes && (
                            <p className="text-gray-600 text-sm mb-4">{request.notes}</p>
                          )}
                        </div>
                        
                        <div className="ml-4">
                          <Button
                            onClick={() => handleAcceptGameRequest(request)}
                            className="bg-green-500 hover:bg-green-600 text-white"
                          >
                            <Zap className="w-4 h-4 mr-2" />
                            {t('accept_game')}
                          </Button>
                        </div>
                      </div>
                    </Card>
                  </motion.div>
                ))
              ) : (
                <div className="text-center py-12 text-gray-500">
                  <Search className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                  <p className="text-lg">אין בקשות משחק פתוחות כרגע</p>
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
