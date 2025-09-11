import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Match } from "@/api/entities";
import { useToast } from "@/components/ui/use-toast";

export default function InvitePlayerModal({ currentUser, opponent, isOpen, onOpenChange, isRTL }) {
  const [formData, setFormData] = useState({
    sport_type: 'tennis',
    match_type: 'singles',
    game_time: ''
  });
  const [error, setError] = useState('');
  const { toast } = useToast();

  const t = (key) => {
    const translations = {
      invite_player: { he: `הזמן את ${opponent?.full_name} למשחק`, en: `Invite ${opponent?.full_name} to a Match` },
      sport_type: { he: "סוג ספורט", en: "Sport Type" },
      match_type: { he: "סוג משחק", en: "Match Type" },
      date_time: { he: "תאריך ושעה", en: "Date & Time" },
      send_invitation: { he: "שלח הזמנה", en: "Send Invitation" },
      cancel: { he: "ביטול", en: "Cancel" },
      fill_all_fields: { he: "נא למלא את כל השדות", en: "Please fill all fields" },
      invitation_sent: { he: "ההזמנה נשלחה בהצלחה!", en: "Invitation sent successfully!" },
      invitation_failed: { he: "שגיאה בשליחת ההזמנה", en: "Failed to send invitation" },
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
    if (!formData.sport_type || !formData.match_type || !formData.game_time) {
      setError(t('fill_all_fields'));
      return;
    }
    setError('');

    try {
      await Match.create({
        player1_id: currentUser.id,
        player2_id: opponent.id,
        sport_type: formData.sport_type,
        match_type: formData.match_type,
        status: 'pending',
        expires_at: formData.game_time // Simplified for now
      });
      toast({
        title: t('invitation_sent'),
        description: `ההזמנה שלך למשחק נגד ${opponent.full_name} נשלחה.`,
      });
      onOpenChange(false);
    } catch (err) {
      console.error("Error creating match invitation:", err);
      setError(t('invitation_failed'));
      toast({
        title: t('invitation_failed'),
        variant: 'destructive',
      });
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent dir={isRTL ? 'rtl' : 'ltr'}>
        <DialogHeader>
          <DialogTitle>{t('invite_player')}</DialogTitle>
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
            <Label htmlFor="game_time">{t('date_time')}</Label>
            <Input id="game_time" name="game_time" type="datetime-local" value={formData.game_time} onChange={handleChange} />
          </div>
          {error && <p className="text-red-500 text-sm">{error}</p>}
        </div>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">{t('cancel')}</Button>
          </DialogClose>
          <Button onClick={handleSubmit}>{t('send_invitation')}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}