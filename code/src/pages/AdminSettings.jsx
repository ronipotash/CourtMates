import React, { useState } from "react";
import { User } from "@/api/entities";
import { Court } from "@/api/entities";
import { GameRequest } from "@/api/entities";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, Database, Trash2, Info, RefreshCw } from "lucide-react";
import { motion } from "framer-motion";

export default function AdminSettings() {
  const [stats, setStats] = useState({
    courts: 0,
    gameRequests: 0,
    users: 0
  });
  const [isLoading, setIsLoading] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false); // New state for deletion
  const [lastUpdated, setLastUpdated] = useState(null);

  const loadStats = async () => {
    setIsLoading(true);
    try {
      const [courts, gameRequests, users] = await Promise.all([
        Court.list(),
        GameRequest.list(),
        User.list()
      ]);
      
      setStats({
        courts: courts.length,
        gameRequests: gameRequests.length,
        users: users.length
      });
      setLastUpdated(new Date().toLocaleString('he-IL'));
    } catch (error) {
      console.error("Error loading stats:", error);
    } finally {
      setIsLoading(false);
    }
  };

  React.useEffect(() => {
    loadStats();
  }, []);

  // New function to delete all demo data
  const handleDeleteDemoData = async () => {
    if (!window.confirm("האם אתה בטוח שברצונך למחוק את כל נתוני הדמו (מגרשים ובקשות משחק)? לא ניתן לשחזר פעולה זו.")) {
      return;
    }

    setIsDeleting(true);
    try {
      // Fetch and delete all courts
      const courtsToDelete = await Court.list();
      if (courtsToDelete.length > 0) {
        await Promise.all(courtsToDelete.map(c => Court.delete(c.id)));
      }

      // Fetch and delete all game requests
      const requestsToDelete = await GameRequest.list();
      if (requestsToDelete.length > 0) {
        await Promise.all(requestsToDelete.map(r => GameRequest.delete(r.id)));
      }

      alert("נתוני הדמו נמחקו בהצלחה!");
      await loadStats(); // Refresh stats after deletion
    } catch (error) {
      console.error("Error deleting demo data:", error);
      alert("אירעה שגיאה במחיקת הנתונים. אנא נסה שוב.");
    } finally {
      setIsDeleting(false);
    }
  };

  const demoDataSections = [
    {
      entity: "Court",
      hebrew: "מגרשים",
      count: stats.courts,
      description: "מגרשי טניס, פאדל ופיקלבול דמו",
      color: "bg-green-100 text-green-800"
    },
    {
      entity: "GameRequest", 
      hebrew: "בקשות משחק",
      count: stats.gameRequests,
      description: "בקשות למשחקים דמו",
      color: "bg-blue-100 text-blue-800"
    },
    {
      entity: "User",
      hebrew: "משתמשים",
      count: stats.users,
      description: "פרופילי משתמשים (אל תמחק!)",
      color: "bg-purple-100 text-purple-800"
    }
  ];

  return (
    <div className="min-h-screen p-4 md:p-8" dir="rtl">
      <div className="max-w-4xl mx-auto space-y-6">
        
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <h1 className="text-3xl font-bold text-gray-900 mb-2">ניהול נתונים דמו</h1>
          <p className="text-gray-600">נהל את נתוני הדגמה של האפליקציה</p>
        </motion.div>

        {/* Stats Overview */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Database className="w-5 h-5" />
              סטטיסטיקות נתונים
            </CardTitle>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={loadStats}
              disabled={isLoading}
            >
              <RefreshCw className={`w-4 h-4 ml-2 ${isLoading ? 'animate-spin' : ''}`} />
              רענן
            </Button>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {demoDataSections.map((section) => (
                <div key={section.entity} className="p-4 bg-gray-50 rounded-lg">
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="font-medium text-gray-900">{section.hebrew}</h4>
                    <Badge className={section.color}>
                      {section.count} רשומות
                    </Badge>
                  </div>
                  <p className="text-sm text-gray-600">{section.description}</p>
                </div>
              ))}
            </div>
            {lastUpdated && (
              <p className="text-xs text-gray-500 mt-4 text-center">
                עודכן לאחרונה: {lastUpdated}
              </p>
            )}
          </CardContent>
        </Card>

        {/* Delete Demo Data Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-600">
              <Trash2 className="w-5 h-5" />
              מחיקת נתוני דמו
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
             <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <Info className="w-5 h-5 text-blue-600 mt-0.5" />
                <div className="text-blue-900">
                  <h4 className="font-medium mb-1">הסבר</h4>
                  <p className="text-sm">
                    לחיצה על הכפתור תמחק את כל המגרשים ובקשות המשחק במערכת.
                    פעולה זו נועדה לאפשר לך להתחיל עם נתונים אמיתיים משלך.
                  </p>
                </div>
              </div>
            </div>
            
            <Button 
              variant="destructive" 
              size="lg" 
              onClick={handleDeleteDemoData} 
              disabled={isDeleting}
              className="w-full"
            >
              {isDeleting ? (
                <>
                  <RefreshCw className="w-4 h-4 ml-2 animate-spin" />
                  מוחק נתונים...
                </>
              ) : (
                <>
                  <Trash2 className="w-4 h-4 ml-2" />
                  מחק את כל נתוני הדמו
                </>
              )}
            </Button>

            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-red-600 mt-0.5" />
                <div className="text-red-900">
                  <h4 className="font-medium mb-1">חשוב!</h4>
                  <p className="text-sm">
                    פעולה זו לא תמחק משתמשים. מחיקת המשתמשים עלולה לגרום לבעיות באפליקציה.
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Demo Data Warning */}
        <Card className="border-amber-200 bg-amber-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-amber-800">
              <AlertTriangle className="w-5 h-5" />
              זהירות - נתונים דמו
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 text-amber-900">
              <p>הנתונים הבאים הם נתוני דגמה ולא אמיתיים:</p>
              <ul className="list-disc list-inside space-y-1 text-sm">
                <li>מגרשי הטניס (שמות וכתובות פיקטיביים)</li>
                <li>בקשות המשחקים (נוצרו לצרכי בדיקה)</li>
                <li>מספר פרופילי משתמשים לבדיקה</li>
              </ul>
            </div>
          </CardContent>
        </Card>
        
        {/* Real Data Recommendation */}
        <Card className="border-green-200 bg-green-50">
          <CardHeader>
            <CardTitle className="text-green-800">המלצה - נתונים אמיתיים</CardTitle>
          </CardHeader>
          <CardContent className="text-green-900">
            <p className="mb-3">
              לאחר מחיקת הנתונים הדמו, תוכל לבקש ממני להוסיף מגרשים אמיתיים.
            </p>
            <ul className="list-disc list-inside space-y-1 text-sm">
              <li>מגרשי טניס אמיתיים מהאזור שלך</li>
              <li>מחירים ומתקנים אמיתיים</li>
              <li>כתובות וטלפונים נכונים</li>
              <li>תמונות אמיתיות של המגרשים</li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}