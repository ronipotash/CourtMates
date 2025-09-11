import React, { useState, useEffect, useCallback } from "react";
import { User } from "@/api/entities";
import { Friendship } from "@/api/entities";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Check, X, UserPlus, Clock, Users, Send } from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { useToast } from "@/components/ui/use-toast";
import TennisLoader from "@/components/ui/tennis-loader";

export default function Friends() {
  const [currentUser, setCurrentUser] = useState(null);
  const [pendingRequests, setPendingRequests] = useState([]); // Incoming requests
  const [sentRequests, setSentRequests] = useState([]);     // Outgoing requests
  const [acceptedFriends, setAcceptedFriends] = useState([]);
  const [usersDetails, setUsersDetails] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  const loadFriendsData = useCallback(async () => {
    setIsLoading(true);
    try {
      const userData = await User.me();
      setCurrentUser(userData);

      // Fetch all friendships where the current user is either the requester or the recipient
      const allFriendships = await Friendship.list(); // Get all friendships first
      
      console.log("All friendships:", allFriendships); // Debug log
      console.log("Current user ID:", userData.id); // Debug log

      const userFriendships = allFriendships.filter(fs => 
        fs.requester_id === userData.id || fs.recipient_id === userData.id
      );

      console.log("User friendships:", userFriendships); // Debug log

      const pending = [];
      const sent = [];
      const accepted = [];
      const otherUserIds = new Set();

      userFriendships.forEach(fs => {
        console.log("Processing friendship:", fs); // Debug log
        
        if (fs.status === 'accepted') {
          accepted.push(fs);
          // Add the ID of the *other* user
          otherUserIds.add(fs.requester_id === userData.id ? fs.recipient_id : fs.requester_id);
        } else if (fs.status === 'pending') {
          if (fs.recipient_id === userData.id) {
            // This is an incoming request (someone sent me a request)
            pending.push(fs);
            otherUserIds.add(fs.requester_id);
            console.log("Found incoming request from:", fs.requester_id); // Debug log
          } else if (fs.requester_id === userData.id) {
            // This is an outgoing request (I sent a request)
            sent.push(fs);
            otherUserIds.add(fs.recipient_id);
            console.log("Found outgoing request to:", fs.recipient_id); // Debug log
          }
        }
      });
      
      console.log("Pending requests:", pending); // Debug log
      console.log("Sent requests:", sent); // Debug log
      console.log("Accepted friends:", accepted); // Debug log
      
      setPendingRequests(pending);
      setSentRequests(sent);
      setAcceptedFriends(accepted);

      // Fetch user details for all related users
      if (otherUserIds.size > 0) {
        try {
          const users = await User.list(); // Get all users first
          const relevantUsers = users.filter(user => otherUserIds.has(user.id));
          console.log("Relevant users:", relevantUsers); // Debug log
          
          const detailsMap = relevantUsers.reduce((acc, user) => {
            acc[user.id] = user;
            return acc;
          }, {});
          setUsersDetails(detailsMap);
          console.log("Users details map:", detailsMap); // Debug log
        } catch (userError) {
          console.error("Error fetching user details:", userError);
        }
      }
    } catch (error) {
      console.error("Error loading friends data:", error);
      toast({
        title: "שגיאה",
        description: "לא ניתן היה לטעון את רשימת החברים.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadFriendsData();
  }, [loadFriendsData]);

  const handleFriendRequest = async (friendshipId, newStatus) => {
    try {
      await Friendship.update(friendshipId, { status: newStatus });
      toast({
        title: "הבקשה עודכנה",
        description: `סטטוס בקשת החברות שונה ל: ${newStatus === 'accepted' ? 'מאושר' : 'נדחה'}.`
      });
      loadFriendsData(); // Refresh the lists
    } catch (error) {
      console.error("Error updating friend request:", error);
      toast({
        title: "שגיאה",
        description: "לא ניתן היה לעדכן את בקשת החברות.",
        variant: "destructive"
      });
    }
  };

  const isRTL = currentUser?.locale === 'he';

  const t = (key) => {
    const translations = {
      friends_page: { he: "חברים", en: "Friends" },
      manage_connections: { he: "נהל את החברים ובקשות החברות שלך", en: "Manage your friends and friend requests" },
      my_friends: { he: "החברים שלי", en: "My Friends" },
      friend_requests: { he: "בקשות חברות", en: "Friend Requests" },
      sent_requests: { he: "בקשות שנשלחו", en: "Sent Requests" },
      no_friends: { he: "עדיין אין לך חברים.", en: "You don't have any friends yet." },
      find_players: { he: "מצא שחקנים", en: "Find Players" },
      no_pending_requests: { he: "אין בקשות חברות שממתינות לאישור.", en: "No pending friend requests." },
      no_sent_requests: { he: "לא שלחת בקשות חברות לאחרונה.", en: "You haven't sent any friend requests recently." },
      accept: { he: "אשר", en: "Accept" },
      decline: { he: "דחה", en: "Decline" },
      pending_approval: { he: "ממתין לאישור", en: "Pending Approval" },
      level: { he: "רמה", en: "Level" }
    };
    return translations[key]?.[isRTL ? 'he' : 'en'] || key;
  };

  if (isLoading) {
    return <TennisLoader message="טוען חברים..." />;
  }

  return (
    <div className="min-h-screen p-4 md:p-8" dir={isRTL ? 'rtl' : 'ltr'}>
      <div className="max-w-4xl mx-auto space-y-6">
        
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900">{t('friends_page')}</h1>
          <p className="text-lg text-gray-600">{t('manage_connections')}</p>
        </div>

        {/* Debug info - Remove in production */}
        <div className="bg-gray-100 p-4 rounded text-xs text-gray-600">
          <p>Debug: חברים: {acceptedFriends.length}, בקשות שקיבלתי: {pendingRequests.length}, בקשות ששלחתי: {sentRequests.length}</p>
        </div>

        <Tabs defaultValue="friends" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="friends" className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              {t('my_friends')} ({acceptedFriends.length})
            </TabsTrigger>
            <TabsTrigger value="requests" className="flex items-center gap-2">
              <UserPlus className="w-4 h-4" />
              {t('friend_requests')} ({pendingRequests.length})
            </TabsTrigger>
            <TabsTrigger value="sent" className="flex items-center gap-2">
              <Send className="w-4 h-4" />
              {t('sent_requests')} ({sentRequests.length})
            </TabsTrigger>
          </TabsList>

          {/* My Friends Tab */}
          <TabsContent value="friends" className="space-y-4">
            {acceptedFriends.length > 0 ? (
              acceptedFriends.map(friendship => {
                const friendId = friendship.requester_id === currentUser.id ? friendship.recipient_id : friendship.requester_id;
                const friend = usersDetails[friendId];
                if (!friend) return null;

                return (
                  <Card key={friendship.id} className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <Avatar className="w-12 h-12">
                          <AvatarImage src={friend.profile_image} alt={friend.full_name} />
                          <AvatarFallback>{friend.full_name?.[0]}</AvatarFallback>
                        </Avatar>
                        <div>
                          <h3 className="font-semibold text-lg">{friend.full_name}</h3>
                          <p className="text-sm text-gray-600">
                            {t('level')} {friend.itn_rating} • {friend.location_city}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge className="bg-green-100 text-green-800">
                          <Check className="w-3 h-3 mr-1" />
                          חברים
                        </Badge>
                        <Link to={createPageUrl(`Profile?id=${friend.id}`)}>
                          <Button variant="outline" size="sm">
                            צפה בפרופיל
                          </Button>
                        </Link>
                      </div>
                    </div>
                  </Card>
                );
              })
            ) : (
              <Card className="text-center py-12">
                <Users className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">{t('no_friends')}</h3>
                <Link to={createPageUrl("GameFinder")}>
                  <Button>{t('find_players')}</Button>
                </Link>
              </Card>
            )}
          </TabsContent>

          {/* Friend Requests Tab (Incoming) */}
          <TabsContent value="requests" className="space-y-4">
            {pendingRequests.length > 0 ? (
              pendingRequests.map(request => {
                const requester = usersDetails[request.requester_id];
                if (!requester) return null;

                return (
                  <Card key={request.id} className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <Avatar className="w-12 h-12">
                          <AvatarImage src={requester.profile_image} alt={requester.full_name} />
                          <AvatarFallback>{requester.full_name?.[0]}</AvatarFallback>
                        </Avatar>
                        <div>
                          <h3 className="font-semibold text-lg">{requester.full_name}</h3>
                          <p className="text-sm text-gray-600">
                            {t('level')} {requester.itn_rating} • {requester.location_city}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          onClick={() => handleFriendRequest(request.id, 'accepted')}
                          className="bg-green-500 hover:bg-green-600"
                        >
                          <Check className="w-4 h-4 mr-1" />
                          {t('accept')}
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleFriendRequest(request.id, 'declined')}
                        >
                          <X className="w-4 h-4 mr-1" />
                          {t('decline')}
                        </Button>
                      </div>
                    </div>
                  </Card>
                );
              })
            ) : (
              <Card className="text-center py-12">
                <UserPlus className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                <p className="text-gray-600">{t('no_pending_requests')}</p>
              </Card>
            )}
          </TabsContent>

          {/* Sent Requests Tab (Outgoing) */}
          <TabsContent value="sent" className="space-y-4">
            {sentRequests.length > 0 ? (
              sentRequests.map(request => {
                const recipient = usersDetails[request.recipient_id];
                if (!recipient) return null;

                return (
                  <Card key={request.id} className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <Avatar className="w-12 h-12">
                          <AvatarImage src={recipient.profile_image} alt={recipient.full_name} />
                          <AvatarFallback>{recipient.full_name?.[0]}</AvatarFallback>
                        </Avatar>
                        <div>
                          <h3 className="font-semibold text-lg">{recipient.full_name}</h3>
                          <p className="text-sm text-gray-600">
                            {t('level')} {recipient.itn_rating} • {recipient.location_city}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge className="bg-yellow-100 text-yellow-800">
                          <Clock className="w-3 h-3 mr-1" />
                          {t('pending_approval')}
                        </Badge>
                        <Link to={createPageUrl(`Profile?id=${recipient.id}`)}>
                          <Button variant="outline" size="sm">
                            צפה בפרופיל
                          </Button>
                        </Link>
                      </div>
                    </div>
                  </Card>
                );
              })
            ) : (
              <Card className="text-center py-12">
                <Send className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                <p className="text-gray-600">{t('no_sent_requests')}</p>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}