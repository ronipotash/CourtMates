import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { HelpCircle } from "lucide-react";

const levels = [
  { itn: 10, level: 'Development', desc: 'שחקן זה רק התחיל לשחק טניס ועדיין לא פיתח מיומנות או טכניקה.' },
  { itn: 9, level: 'Development', desc: 'שחקן זה משחק כמה חודשים. יכול להעביר ולהחזיר חבטות כף יד בקצב איטי.' },
  { itn: 8, level: 'Beginner', desc: 'שחקן זה יכול לכוון כדור לצדדים (כף וגב יד) ולשמור על ראלי בצורה סבירה.' },
  { itn: 7, level: 'Beginner', desc: 'יציב יחסית במשחק עם כדורים בקצב נמוך – עדיין לא יציב בכל סוגי החבטות ואין לו שליטה בעוצמת הכדור ובסרב.' },
  { itn: 6, level: 'Intermediate', desc: 'יציב בכל סוגי החבטות, שולט בעוצמות הכדור ובסרב, בעל טכניקה סבירה ויכול לשמור ראלי בצורה טובה כולל זוויות וספין.' },
  { itn: 5, level: 'Intermediate', desc: 'שולט ברמה גבוהה בכל סוגי החבטות, משחק רשת ברמה טובה, וחובט כדורי עומק וסרבים עם עוצמה.' },
  { itn: 4, level: 'Advanced', desc: 'משחק מספר שנים, בעל טכניקה גבוהה בכל החבטות כולל משחק רשת, סרב ראשון עוצמתי וסרב שני יציב. משחק בקצב מהיר ותחרותי.' },
  { itn: 3, level: 'Advanced', desc: 'משחק שנים רבות, בעל יכולת טובה לצפות מראש את מהלך המשחק, לשלוט בקצב המשחק ולייצר ווינרים בקלות ובעוצמה רבה.' },
  { itn: 2, level: 'Pro', desc: 'שחקן זה הינו בעל דירוג עולמי ומחזיק בניקוד בין לאומי המוכר ב ITF. משתתף בסבב בין לאומי ומדורג או היה מדורג בעולם.' },
  { itn: 1, level: 'Pro', desc: 'שחקן מקצוען, מדורג בעולם, משתתף בסבב בין לאומי וזהו עיסוקו העיקרי.' }
];

export default function SkillLevelGuide() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon">
          <HelpCircle className="w-5 h-5 text-gray-500" />
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl" dir="rtl">
        <DialogHeader>
          <DialogTitle>מדריך רמות משחק (ITN)</DialogTitle>
        </DialogHeader>
        <div className="max-h-[70vh] overflow-y-auto pr-2">
          <div className="space-y-4">
            {levels.map(level => (
              <div key={level.itn} className="flex items-start gap-4 p-4 bg-gray-50 rounded-lg">
                <div className="flex-shrink-0 w-12 h-12 bg-orange-500 text-white flex items-center justify-center rounded-full font-bold text-xl">
                  {level.itn}
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-lg text-gray-900">{level.level}</h3>
                  <p className="text-gray-600">{level.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}