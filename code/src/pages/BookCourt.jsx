import React, { useState, useEffect } from "react";
import { User } from "@/api/entities";
import { Court } from "@/api/entities";
import { Booking } from "@/api/entities";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { 
  Calendar as CalendarIcon, 
  Clock,
  MapPin,
  CreditCard,
  Users,
  Plus,
  Minus,
  Star,
  ArrowRight
} from "lucide-react";
import { motion } from "framer-motion";
import { format } from "date-fns";

export default function BookCourt() {
  const [user, setUser] = useState(null);
  const [court, setCourt] = useState(null);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedTime, setSelectedTime] = useState('');
  const [duration, setDuration] = useState(1);
  const [paymentMode, setPaymentMode] = useState('split');
  const [participants, setParticipants] = useState([]);
  const [newParticipantEmail, setNewParticipantEmail] = useState('');
  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadCourtData();
  }, []);

  const loadCourtData = async () => {
    try {
      const userData = await User.me();
      setUser(userData);
      
      // Get court ID from URL
      const urlParams = new URLSearchParams(window.location.search);
      const courtId = urlParams.get('court');
      
      if (courtId) {
        const courtData = await Court.filter({ id: courtId });
        if (courtData.length > 0) {
          setCourt(courtData[0]);
        }
      }
    } catch (error) {
      console.error("Error loading court data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const addParticipant = () => {
    if (newParticipantEmail && !participants.find(p => p.email === newParticipantEmail)) {
      setParticipants([
        ...participants,
        {
          email: newParticipantEmail,
          user_name: newParticipantEmail.split('@')[0],
          split_percentage: paymentMode === 'split' ? 100 / (participants.length + 2) : 0
        }
      ]);
      setNewParticipantEmail('');
      
      // Recalculate splits
      if (paymentMode === 'split') {
        const newSplit = 100 / (participants.length + 2);
        setParticipants(prev => prev.map(p => ({...p, split_percentage: newSplit})));
      }
    }
  };

  const removeParticipant = (email) => {
    setParticipants(prev => prev.filter(p => p.email !== email));
  };

  const createBooking = async () => {
    try {
      const startDateTime = new Date(selectedDate);
      const [hours, minutes] = selectedTime.split(':');
      startDateTime.setHours(parseInt(hours), parseInt(minutes));
      
      const endDateTime = new Date(startDateTime);
      endDateTime.setHours(startDateTime.getHours() + duration);

      const totalAmount = court.price_per_hour * duration;
      
      const bookingParticipants = [
        {
          user_id: user.id,
          user_name: user.full_name,
          split_percentage: paymentMode === 'split' ? 100 / (participants.length + 1) : 100,
          amount_ils: paymentMode === 'split' ? totalAmount / (participants.length + 1) : totalAmount,
          payment_status: 'pending'
        },
        ...participants.map(p => ({
          ...p,
          amount_ils: paymentMode === 'split' ? totalAmount / (participants.length + 1) : 0,
          payment_status: 'pending'
        }))
      ];

      await Booking.create({
        court_id: court.id,
        host_user_id: user.id,
        participants: bookingParticipants,
        start_time: startDateTime.toISOString(),
        end_time: endDateTime.toISOString(),
        total_amount: totalAmount,
        payment_mode: paymentMode,
        status: 'pending'
      });

      // Redirect to bookings page
      window.location.href = '/Bookings';
      
    } catch (error) {
      console.error("Error creating booking:", error);
    }
  };

  const locale = user?.locale || 'he';
  const isRTL = locale === 'he';

  const t = (key) => {
    const translations = {
      book_court: { he: "הזמן מגרש", en: "Book Court" },
      select_date_time: { he: "בחר תאריך ושעה", en: "Select Date & Time" },
      select_date: { he: "בחר תאריך", en: "Select Date" },
      select_time: { he: "בחר שעה", en: "Select Time" },
      duration: { he: "משך זמן", en: "Duration" },
      hours: { he: "שעות", en: "hours" },
      hour: { he: "שעה", en: "hour" },
      add_participants: { he: "הוסף משתתפים", en: "Add Participants" },
      participant_email: { he: "אימייל משתתף", en: "Participant Email" },
      add_participant: { he: "הוסף משתתף", en: "Add Participant" },
      payment_method: { he: "אמצעי תשלום", en: "Payment Method" },
      split_payment: { he: "חלוקת תשלום", en: "Split Payment" },
      host_pays: { he: "המארח משלם", en: "Host Pays" },
      review_booking: { he: "סקור הזמנה", en: "Review Booking" },
      total_cost: { he: "עלות כוללת", en: "Total Cost" },
      your_share: { he: "החלק שלך", en: "Your Share" },
      next: { he: "הבא", en: "Next" },
      back: { he: "חזור", en: "Back" },
      confirm_booking: { he: "אשר הזמנה", en: "Confirm Booking" },
      per_hour: { he: "לשעה", en: "per hour" },
      remove: { he: "הסר", en: "Remove" }
    };
    return translations[key]?.[locale] || key;
  };

  const timeSlots = [
    '06:00', '07:00', '08:00', '09:00', '10:00', '11:00',
    '12:00', '13:00', '14:00', '15:00', '16:00', '17:00',
    '18:00', '19:00', '20:00', '21:00', '22:00'
  ];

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

  if (!court) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-bold text-gray-900 mb-2">Court not found</h2>
          <p className="text-gray-600">Please select a court from the courts page</p>
        </div>
      </div>
    );
  }

  const totalCost = court.price_per_hour * duration;
  const userShare = paymentMode === 'split' ? totalCost / (participants.length + 1) : totalCost;

  return (
    <div className={`min-h-screen p-4 md:p-8 ${isRTL ? 'rtl' : 'ltr'}`} dir={isRTL ? 'rtl' : 'ltr'}>
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <h1 className="text-3xl font-bold text-gray-900 mb-2">{t('book_court')}</h1>
          <p className="text-gray-600">{court.name}</p>
        </motion.div>

        {/* Court Info Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-gradient-to-br from-green-400 to-green-600 rounded-lg flex items-center justify-center">
                  <MapPin className="w-8 h-8 text-white" />
                </div>
                <div className="flex-1">
                  <h2 className="text-xl font-bold text-gray-900">{court.name}</h2>
                  <div className="flex items-center gap-4 mt-1">
                    <div className="flex items-center gap-1">
                      <MapPin className="w-4 h-4 text-gray-500" />
                      <span className="text-sm text-gray-600">{court.city}</span>
                    </div>
                    <Badge variant="outline">{court.surface}</Badge>
                    <div className="flex items-center gap-1">
                      <Star className="w-4 h-4 text-yellow-400 fill-current" />
                      <span className="text-sm font-medium">{court.rating}</span>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-orange-600">₪{court.price_per_hour}</p>
                  <p className="text-sm text-gray-500">{t('per_hour')}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Booking Steps */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card>
            <CardHeader>
              <CardTitle>Step {step} of 3</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              
              {/* Step 1: Date & Time */}
              {step === 1 && (
                <div className="space-y-6">
                  <h3 className="text-lg font-semibold">{t('select_date_time')}</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-700">{t('select_date')}</label>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button variant="outline" className="w-full justify-start text-left">
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {format(selectedDate, 'PPP')}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0">
                          <Calendar
                            mode="single"
                            selected={selectedDate}
                            onSelect={setSelectedDate}
                            disabled={(date) => date < new Date()}
                          />
                        </PopoverContent>
                      </Popover>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-700">{t('select_time')}</label>
                      <Select value={selectedTime} onValueChange={setSelectedTime}>
                        <SelectTrigger>
                          <SelectValue placeholder="בחר שעה" />
                        </SelectTrigger>
                        <SelectContent>
                          {timeSlots.map(time => (
                            <SelectItem key={time} value={time}>{time}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">{t('duration')}</label>
                    <div className="flex items-center gap-4">
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => setDuration(Math.max(1, duration - 1))}
                        disabled={duration <= 1}
                      >
                        <Minus className="w-4 h-4" />
                      </Button>
                      <span className="text-lg font-medium w-20 text-center">
                        {duration} {duration === 1 ? t('hour') : t('hours')}
                      </span>
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => setDuration(duration + 1)}
                      >
                        <Plus className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              )}

              {/* Step 2: Participants & Payment */}
              {step === 2 && (
                <div className="space-y-6">
                  <h3 className="text-lg font-semibold">{t('add_participants')}</h3>
                  
                  <div className="space-y-4">
                    <div className="flex gap-2">
                      <Input
                        placeholder={t('participant_email')}
                        value={newParticipantEmail}
                        onChange={(e) => setNewParticipantEmail(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && addParticipant()}
                      />
                      <Button onClick={addParticipant}>
                        <Plus className="w-4 h-4 mr-2" />
                        {t('add_participant')}
                      </Button>
                    </div>

                    {participants.length > 0 && (
                      <div className="space-y-2">
                        <p className="text-sm font-medium text-gray-700">משתתפים:</p>
                        {participants.map((participant, index) => (
                          <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                            <span>{participant.user_name}</span>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => removeParticipant(participant.email)}
                            >
                              <Minus className="w-4 h-4" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-700">{t('payment_method')}</label>
                      <Select value={paymentMode} onValueChange={setPaymentMode}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="split">{t('split_payment')}</SelectItem>
                          <SelectItem value="host_pays">{t('host_pays')}</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
              )}

              {/* Step 3: Review */}
              {step === 3 && (
                <div className="space-y-6">
                  <h3 className="text-lg font-semibold">{t('review_booking')}</h3>
                  
                  <div className="bg-gray-50 rounded-lg p-6 space-y-4">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Court:</span>
                      <span className="font-medium">{court.name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Date:</span>
                      <span className="font-medium">{format(selectedDate, 'PPP')}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Time:</span>
                      <span className="font-medium">{selectedTime}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Duration:</span>
                      <span className="font-medium">{duration} {duration === 1 ? t('hour') : t('hours')}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">{t('total_cost')}:</span>
                      <span className="font-bold text-orange-600">₪{totalCost}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">{t('your_share')}:</span>
                      <span className="font-bold text-green-600">₪{Math.round(userShare)}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Navigation Buttons */}
              <div className="flex justify-between pt-6 border-t">
                <Button
                  variant="outline"
                  onClick={() => setStep(Math.max(1, step - 1))}
                  disabled={step === 1}
                >
                  {t('back')}
                </Button>
                
                {step < 3 ? (
                  <Button
                    onClick={() => setStep(step + 1)}
                    disabled={step === 1 && (!selectedDate || !selectedTime)}
                    className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600"
                  >
                    {t('next')}
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                ) : (
                  <Button
                    onClick={createBooking}
                    className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700"
                  >
                    <CreditCard className="w-4 h-4 mr-2" />
                    {t('confirm_booking')}
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}