
import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { GameRequest } from "@/api/entities";
import { X } from "lucide-react";

export default function CreateGameRequestForm({ user, isOpen, onOpenChange, onSuccess, isRTL }) {
  const [formData, setFormData] = useState({
    sport_type: 'tennis',
    match_type: 'singles',
    location_city: user?.location_city || '',
    court_name: '',
    game_time: '',
    duration_minutes: 60,
    notes: ''
  });
  const [error, setError] = useState('');

  const t = (key) => {
    const translations = {
      post_game: { he: "פרסם משחק חדש", en: "Post a New Game" },
      sport_type: { he: "סוג ספורט", en: "Sport Type" },
      match_type: { he: "סוג משחק", en: "Match Type" },
      city: { he: "עיר", en: "City" },
      court_name: { he: "שם מגרש (אופציונלי)", en: "Court Name (Optional)" },
      date_time: { he: "תאריך ושעה", en: "Date & Time" },
      duration: { he: "משך (דקות)", en: "Duration (minutes)" },
      notes: { he: "הערות נוספות", en: "Additional Notes" },
      notes_placeholder: { he: "למשל: 'מחפש משחק רגוע', 'רמה תחרותית' וכו'", en: "e.g., 'Looking for a relaxed game', 'Competitive level'" },
      post: { he: "פרסם", en: "Post" },
      cancel: { he: "ביטול", en: "Cancel" },
      fill_all_fields: { he: "נא למלא את כל השדות", en: "Please fill all fields" },
      tennis: { he: "טניס", en: "Tennis" },
      padel: { he: "פאדל", en: "Padel" },
      pickleball: { he: "פיקלבול", en: "Pickleball" },
      singles: { he: "יחידים", en: "Singles" },
      doubles: { he: "זוגות", en: "Doubles" }
    };
    return translations[key]?.[isRTL ? 'he' : 'en'] || key;
  };
  
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (name, value) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async () => {
    if (!formData.sport_type || !formData.match_type || !formData.location_city || !formData.game_time) {
      setError(t('fill_all_fields'));
      return;
    }
    setError('');

    try {
      await GameRequest.create({
        ...formData,
        creator_id: user.id,
        duration_minutes: Number(formData.duration_minutes),
      });
      onSuccess();
      onOpenChange(false);
      // Reset form
      setFormData({
        sport_type: 'tennis',
        match_type: 'singles',
        location_city: user?.location_city || '',
        court_name: '',
        game_time: '',
        duration_minutes: 60,
        notes: ''
      });
    } catch (err) {
      console.error("Error creating game request:", err);
      setError("שגיאה ביצירת הבקשה. נסה שוב.");
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent dir={isRTL ? 'rtl' : 'ltr'} className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            {t('post_game')}
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => onOpenChange(false)}
              className="h-6 w-6"
            >
              <X className="h-4 w-4" />
            </Button>
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>{t('sport_type')}</Label>
              <Select value={formData.sport_type} onValueChange={(v) => handleSelectChange('sport_type', v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="tennis">{t('tennis')}</SelectItem>
                  <SelectItem value="padel">{t('padel')}</SelectItem>
                  <SelectItem value="pickleball">{t('pickleball')}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>{t('match_type')}</Label>
              <Select value={formData.match_type} onValueChange={(v) => handleSelectChange('match_type', v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="singles">{t('singles')}</SelectItem>
                  <SelectItem value="doubles">{t('doubles')}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div>
            <Label htmlFor="location_city">{t('city')}</Label>
            <Input id="location_city" name="location_city" value={formData.location_city} onChange={handleChange} />
          </div>
          <div>
            <Label htmlFor="court_name">{t('court_name')}</Label>
            <Input id="court_name" name="court_name" value={formData.court_name} onChange={handleChange} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="game_time">{t('date_time')}</Label>
              <Input id="game_time" name="game_time" type="datetime-local" value={formData.game_time} onChange={handleChange} />
            </div>
            <div>
              <Label htmlFor="duration_minutes">{t('duration')}</Label>
              <Input id="duration_minutes" name="duration_minutes" type="number" value={formData.duration_minutes} onChange={handleChange} step="15" />
            </div>
          </div>
          <div>
            <Label htmlFor="notes">{t('notes')}</Label>
            <Textarea id="notes" name="notes" value={formData.notes} onChange={handleChange} placeholder={t('notes_placeholder')} />
          </div>
          {error && <p className="text-red-500 text-sm">{error}</p>}
        </div>
        <DialogFooter className="flex gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {t('cancel')}
          </Button>
          <Button onClick={handleSubmit}>{t('post')}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
