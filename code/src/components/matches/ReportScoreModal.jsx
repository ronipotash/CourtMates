
import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Match as MatchEntity } from "@/api/entities";
import { User } from "@/api/entities";

export default function ReportScoreModal({ match, user, opponent, isOpen, onOpenChange, onReportSuccess }) {
  const [playerScore, setPlayerScore] = useState('');
  const [opponentScore, setOpponentScore] = useState('');
  const [error, setError] = useState('');

  const isPlayer1 = match.player1_id === user.id;

  const handleSubmit = async () => {
    if (!playerScore || !opponentScore || isNaN(playerScore) || isNaN(opponentScore)) {
      setError("יש להזין תוצאה חוקית.");
      return;
    }
    
    setError('');
    
    try {
      const p1Score = isPlayer1 ? Number(playerScore) : Number(opponentScore);
      const p2Score = isPlayer1 ? Number(opponentScore) : Number(playerScore);
      
      // Update the match with the score and set the reporter
      await MatchEntity.update(match.id, {
        player1_score: p1Score,
        player2_score: p2Score,
        status: 'awaiting_result',
        result_reporter_id: user.id,
        // The reporter automatically confirms their side
        [isPlayer1 ? 'player1_result_confirmed' : 'player2_result_confirmed']: true,
      });

      onReportSuccess();
      onOpenChange(false);
    } catch (err) {
      setError("שגיאה בדיווח התוצאה. נסה שוב.");
      console.error("Error reporting score:", err);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent dir="rtl">
        <DialogHeader>
          <DialogTitle>דווח על תוצאת המשחק</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="grid grid-cols-2 gap-4 items-center">
            <Label htmlFor="playerScore" className="text-right">{user.full_name}</Label>
            <Input
              id="playerScore"
              type="number"
              value={playerScore}
              onChange={(e) => setPlayerScore(e.target.value)}
              className="col-span-1"
            />
          </div>
          <div className="grid grid-cols-2 gap-4 items-center">
            <Label htmlFor="opponentScore" className="text-right">{opponent.full_name}</Label>
            <Input
              id="opponentScore"
              type="number"
              value={opponentScore}
              onChange={(e) => setOpponentScore(e.target.value)}
              className="col-span-1"
            />
          </div>
          {error && <p className="text-red-500 text-sm">{error}</p>}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>ביטול</Button>
          <Button onClick={handleSubmit}>שלח תוצאה</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
