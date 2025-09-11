
import React, { useState, useEffect, useCallback } from "react";
import { User } from "@/api/entities";
import { GameRequest } from "@/api/entities";
import { Match as MatchEntity } from "@/api/entities";
import { Message } from "@/api/entities";
import { Friendship } from "@/api/entities"; // Import Friendship
import { Button } from "@/components/ui/button";
import { Plus, Search } from "lucide-react";
import { motion } from "framer-motion";
import GameRequestCard from "@/components/games/GameRequestCard";
import CreateGameRequestForm from "@/components/games/CreateGameRequestForm";
import { createPageUrl } from "@/utils";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Link } from "react-router-dom";
import { toast } from "sonner"; // Fixed import for toast

// Function to validate if an ID is a valid MongoDB ObjectId format
const isValidObjectId = (id) => {
  if (typeof id !== 'string') return false;
  return /^[0-9a-fA-F]{24}$/.test(id);
};

export default function GameFinder() {
  const [user, setUser] = useState(null);
  const [allUsers, setAllUsers] = useState({});
  const [openGameRequests, setOpenGameRequests] = useState([]);
  const [filteredRequests, setFilteredRequests] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [error, setError] = useState(null);

  // Filters
  const [filters, setFilters] = useState({
      sportType: 'all',
      city: 'all',
      date: ''
  });

  const loadData = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      const userData = await User.me();
      setUser(userData);

      const requests = await GameRequest.filter({ status: 'open' }, '-created_date');
      setOpenGameRequests(requests);
      setFilteredRequests(requests);

      const allCreatorIds = [...new Set(requests.map(r => r.creator_id))].filter(Boolean);
      const validCreatorIds = allCreatorIds.filter(id => isValidObjectId(id));
      
      if (validCreatorIds.length > 0) {
        try {
          const creators = await User.filter({ id: { $in: validCreatorIds } });
          const creatorsMap = creators.reduce((acc, creator) => {
            acc[creator.id] = creator;
            return acc;
          }, {});
          setAllUsers(creatorsMap);
        } catch (userError) {
          console.warn("Error loading user data:", userError);
          setAllUsers({});
        }
      } else {
        setAllUsers({});
      }
    } catch (error) {
      console.error("Error loading data:", error);
      setError("אירעה שגיאה בטעינת הנתונים. אנא רענן את הדף ונסה שוב.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const applyFilters = useCallback(() => {
    let filtered = openGameRequests;
    
    if (filters.sportType !== 'all') {
      filtered = filtered.filter(r => r.sport_type === filters.sportType);
    }
    if (filters.city !== 'all') {
      filtered = filtered.filter(r => r.location_city === filters.city);
    }
    if (filters.date) {
      filtered = filtered.filter(r => new Date(r.game_time).toDateString() === new Date(filters.date).toDateString());
    }

    setFilteredRequests(filtered);
  }, [openGameRequests, filters]);

  useEffect(() => {
    applyFilters();
  }, [applyFilters]);

  const handleSendFriendRequest = async (recipientId) => {
    if (!user) return;
    try {
      await Friendship.create({
        requester_id: user.id,
        recipient_id: recipientId,
        status: 'pending'
      });
      toast.success("בקשת חברות נשלחה!");
    } catch (err) {
      console.error("Error sending friend request from toast:", err);
      toast.error("שגיאה בשליחת בקשת חברות");
    }
  };

  const handleAcceptGame = async (request) => {
    try {
      if (!user) {
        throw new Error("User not found");
      }
      const creatorName = allUsers[request.creator_id]?.full_name || 'השחקן';

      // 1. Create the match
      await MatchEntity.create({
        player1_id: request.creator_id,
        player2_id: user.id,
        sport_type: request.sport_type,
        match_type: request.match_type,
        status: 'accepted'
      });

      // 2. Mark the game request as matched
      await GameRequest.update(request.id, { status: 'matched' });
      
      // 3. Create a new message thread
      const threadId = [user.id, request.creator_id].sort().join('_');
      await Message.create({
        thread_id: threadId,
        sender_id: 'system', // Indicates a system-generated message
        content: `המשחק ביניכם אושר! אתם יכולים לתאם פרטים כאן.`,
        message_type: 'system'
      });
      
      // 4. Check if they are already friends
      const existingFriendship = await Friendship.filter({
        $or: [
            { requester_id: user.id, recipient_id: request.creator_id },
            { requester_id: request.creator_id, recipient_id: user.id }
        ]
      });

      // 5. Show success toast with optional friend request
      if (existingFriendship.length === 0) {
        toast.success(`המשחק אושר! המשחק עם ${creatorName} נקבע.`, {
          description: "תרצה לשלוח לו בקשת חברות?",
          action: {
            label: "שלח בקשה",
            onClick: () => handleSendFriendRequest(request.creator_id)
          }
        });
      } else {
         toast.success(`המשחק אושר! המשחק עם ${creatorName} נקבע. תוכלו לתאם פרטים בעמוד ההודעות.`);
      }
      
      // 6. Refresh the list to remove the accepted game
      loadData();

    } catch (err) {
      console.error("Error accepting game:", err);
      setError("אירעה שגיאה בהצטרפות למשחק. נסה שוב.");
      toast.error("אירעה שגיאה בהצטרפות למשחק. נסה שוב.");
    }
  };
  
  const uniqueCities = [...new Set(openGameRequests.map(r => r.location_city))].filter(Boolean);
  const isRTL = user?.locale === 'he';

  const t = (key) => {
    const translations = {
      game_board: { he: "לוח המשחקים", en: "Game Board" },
      find_your_next_match: { he: "מצא את המשחק הבא שלך", en: "Find Your Next Match" },
      post_new_game: { he: "פרסם משחק חדש", en: "Post a New Game" },
      filters: { he: "מסננים", en: "Filters" },
      all_sports: { he: "כל הספורטים", en: "All Sports" },
      tennis: { he: "טניס", en: "Tennis" },
      padel: { he: "פאדל", en: "Padel" },
      pickleball: { he: "פיקלבול", en: "Pickleball" },
      all_cities: { he: "כל הערים", en: "All Cities" },
      date: { he: "תאריך", en: "Date" },
      no_open_games: { he: "אין כרגע משחקים פתוחים", en: "No open games right now" },
      be_the_first: { he: "היה הראשון לפרסם משחק!", en: "Be the first to post a game!" },
      error_occurred: { he: "אירעה שגיאה", en: "An error occurred" },
      try_again: { he: "נסה שוב", en: "Try Again" }
    };
    return translations[key]?.[isRTL ? 'he' : 'en'] || key;
  };
  
  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="w-8 h-8 border-2 border-orange-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen p-4 md:p-8" dir={isRTL ? 'rtl' : 'ltr'}>
        <div className="max-w-4xl mx-auto">
          <div className="text-center py-12">
            <div className="text-red-500 text-lg mb-4">{error}</div>
            <Button onClick={loadData} variant="outline">
              {t('try_again')}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4 md:p-8" dir={isRTL ? 'rtl' : 'ltr'}>
      <div className="max-w-4xl mx-auto space-y-8">
        <header className="text-center space-y-2">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900">{t('game_board')}</h1>
          <p className="text-lg text-gray-600">{t('find_your_next_match')}</p>
        </header>

        <div className="flex justify-center">
            <Button onClick={() => setIsModalOpen(true)} size="lg" className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white shadow-lg">
                <Plus className="w-5 h-5 me-2" />
                {t('post_new_game')}
            </Button>
        </div>

        <Card className="p-4 md:p-6">
            <CardHeader>
                <CardTitle className="text-lg">{t('filters')}</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Select value={filters.sportType} onValueChange={(v) => setFilters(f => ({...f, sportType: v}))}>
                    <SelectTrigger><SelectValue placeholder={t('all_sports')} /></SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">{t('all_sports')}</SelectItem>
                        <SelectItem value="tennis">{t('tennis')}</SelectItem>
                        <SelectItem value="padel">{t('padel')}</SelectItem>
                        <SelectItem value="pickleball">{t('pickleball')}</SelectItem>
                    </SelectContent>
                </Select>
                 <Select value={filters.city} onValueChange={(v) => setFilters(f => ({...f, city: v}))}>
                    <SelectTrigger><SelectValue placeholder={t('all_cities')} /></SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">{t('all_cities')}</SelectItem>
                        {uniqueCities.map(city => <SelectItem key={city} value={city}>{city}</SelectItem>)}
                    </SelectContent>
                </Select>
                <Input type="date" value={filters.date} onChange={(e) => setFilters(f => ({...f, date: e.target.value}))} />
            </CardContent>
        </Card>

        <main className="space-y-4">
          {filteredRequests.length > 0 ? (
            filteredRequests.map(request => (
              <GameRequestCard
                key={request.id}
                request={request}
                creator={allUsers[request.creator_id] || { 
                  full_name: 'משתמש', 
                  location_city: request.location_city,
                  itn_rating: null,
                  profile_image: null 
                }}
                onAccept={handleAcceptGame}
                currentUser={user}
                isRTL={isRTL}
              />
            ))
          ) : (
            <div className="text-center py-12 text-gray-500">
                <Search className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                <p className="text-lg">{t('no_open_games')}</p>
                <p>{t('be_the_first')}</p>
            </div>
          )}
        </main>
      </div>

      {user && (
        <CreateGameRequestForm
          user={user}
          isOpen={isModalOpen}
          onOpenChange={setIsModalOpen}
          onSuccess={loadData}
          isRTL={isRTL}
        />
      )}
    </div>
  );
}
