import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { User } from "@/api/entities";
import { Booking } from "@/api/entities";
import { Court } from "@/api/entities";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Calendar, 
  MapPin, 
  Clock,
  Users,
  CreditCard,
  AlertTriangle,
  CheckCircle,
  Plus,
  Eye
} from "lucide-react";
import { motion } from "framer-motion";

export default function Bookings() {
  const [user, setUser] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [courts, setCourts] = useState({});
  const [activeTab, setActiveTab] = useState('upcoming');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadBookingsData();
  }, []);

  const loadBookingsData = async () => {
    try {
      const userData = await User.me();
      setUser(userData);
      
      // Load user's bookings
      const userBookings = await Booking.filter({
        $or: [
          { host_user_id: userData.id },
          { "participants.user_id": userData.id }
        ]
      }, '-created_date');
      setBookings(userBookings);

      // Load court details for bookings
      const courtIds = [...new Set(userBookings.map(b => b.court_id))];
      const courtData = {};
      for (const courtId of courtIds) {
        try {
          const court = await Court.filter({ id: courtId });
          if (court.length > 0) {
            courtData[courtId] = court[0];
          }
        } catch (error) {
          console.error(`Error loading court ${courtId}:`, error);
        }
      }
      setCourts(courtData);
      
    } catch (error) {
      console.error("Error loading bookings:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const getBookingsByStatus = (status) => {
    const now = new Date();
    return bookings.filter(booking => {
      const startTime = new Date(booking.start_time);
      switch (status) {
        case 'upcoming':
          return startTime > now && (booking.status === 'confirmed' || booking.status === 'pending');
        case 'past':
          return startTime <= now || booking.status === 'completed';
        case 'cancelled':
          return booking.status === 'cancelled';
        default:
          return true;
      }
    });
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      confirmed: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800',
      completed: 'bg-blue-100 text-blue-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const locale = user?.locale || 'he';
  const isRTL = locale === 'he';

  const t = (key) => {
    const translations = {
      my_bookings: { he: "ההזמנות שלי", en: "My Bookings" },
      book_court: { he: "הזמן מגרש", en: "Book Court" },
      upcoming: { he: "קרובים", en: "Upcoming" },
      past: { he: "עברו", en: "Past" },
      cancelled: { he: "בוטלו", en: "Cancelled" },
      no_bookings: { he: "אין הזמנות", en: "No bookings" },
      view_details: { he: "צפה בפרטים", en: "View Details" },
      participants: { he: "משתתפים", en: "Participants" },
      total_cost: { he: "עלות כוללת", en: "Total Cost" },
      your_share: { he: "החלק שלך", en: "Your Share" },
      pending: { he: "ממתין", en: "Pending" },
      confirmed: { he: "מאושר", en: "Confirmed" },
      cancelled: { he: "בוטל", en: "Cancelled" },
      completed: { he: "הושלם", en: "Completed" },
      host: { he: "מארח", en: "Host" },
      participant: { he: "משתתף", en: "Participant" }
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
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex justify-between items-center"
        >
          <h1 className="text-3xl font-bold text-gray-900">{t('my_bookings')}</h1>
          <Link to={createPageUrl("Courts")}>
            <Button className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600">
              <Plus className="w-4 h-4 mr-2" />
              {t('book_court')}
            </Button>
          </Link>
        </motion.div>

        {/* Tabs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="upcoming">{t('upcoming')}</TabsTrigger>
              <TabsTrigger value="past">{t('past')}</TabsTrigger>
              <TabsTrigger value="cancelled">{t('cancelled')}</TabsTrigger>
            </TabsList>

            <TabsContent value="upcoming" className="mt-6">
              <BookingsList 
                bookings={getBookingsByStatus('upcoming')} 
                courts={courts}
                user={user}
                t={t}
                isRTL={isRTL}
              />
            </TabsContent>

            <TabsContent value="past" className="mt-6">
              <BookingsList 
                bookings={getBookingsByStatus('past')} 
                courts={courts}
                user={user}
                t={t}
                isRTL={isRTL}
              />
            </TabsContent>

            <TabsContent value="cancelled" className="mt-6">
              <BookingsList 
                bookings={getBookingsByStatus('cancelled')} 
                courts={courts}
                user={user}
                t={t}
                isRTL={isRTL}
              />
            </TabsContent>
          </Tabs>
        </motion.div>
      </div>
    </div>
  );
}

function BookingsList({ bookings, courts, user, t, isRTL }) {
  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      confirmed: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800',
      completed: 'bg-blue-100 text-blue-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  if (bookings.length === 0) {
    return (
      <div className="text-center py-12">
        <Calendar className="w-16 h-16 mx-auto text-gray-300 mb-4" />
        <p className="text-gray-500 text-lg">{t('no_bookings')}</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {bookings.map((booking, index) => {
        const court = courts[booking.court_id];
        const isHost = booking.host_user_id === user?.id;
        const userParticipant = booking.participants?.find(p => p.user_id === user?.id);
        
        return (
          <motion.div
            key={booking.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card className="hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-orange-100 to-amber-100 rounded-lg flex items-center justify-center">
                      <Calendar className="w-6 h-6 text-orange-600" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">
                        {court?.name || `Court #${booking.court_id?.slice(-4)}`}
                      </h3>
                      <div className="flex items-center gap-2 text-gray-600">
                        <MapPin className="w-4 h-4" />
                        <span className="text-sm">{court?.city || 'Unknown location'}</span>
                      </div>
                      <div className="flex items-center gap-2 text-gray-600 mt-1">
                        <Clock className="w-4 h-4" />
                        <span className="text-sm">
                          {new Date(booking.start_time).toLocaleDateString(isRTL ? 'he-IL' : 'en-US')}
                          {' • '}
                          {new Date(booking.start_time).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                          {' - '}
                          {new Date(booking.end_time).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <Badge className={getStatusColor(booking.status)}>
                      {t(booking.status)}
                    </Badge>
                    <div className="mt-2">
                      <Badge variant="outline">
                        {isHost ? t('host') : t('participant')}
                      </Badge>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t">
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-gray-500" />
                    <span className="text-sm text-gray-600">
                      {booking.participants?.length || 1} {t('participants')}
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <CreditCard className="w-4 h-4 text-gray-500" />
                    <span className="text-sm text-gray-600">
                      {t('total_cost')}: ₪{booking.total_amount}
                    </span>
                  </div>

                  <div className="flex justify-end">
                    <Button variant="outline" size="sm">
                      <Eye className="w-4 h-4 mr-2" />
                      {t('view_details')}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        );
      })}
    </div>
  );
}