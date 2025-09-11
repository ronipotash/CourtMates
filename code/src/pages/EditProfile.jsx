import React, { useState, useEffect, useCallback } from "react";
import { User } from "@/api/entities";
import { Racket } from "@/api/entities";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import TennisLoader from "@/components/ui/tennis-loader";
import { useToast } from "@/components/ui/use-toast";
import { Trash2, PlusCircle, Save } from "lucide-react";
import { motion } from "framer-motion";

const racketData = {
  "Wilson": ["Pro Staff", "Blade", "Clash", "Ultra", "Shift"],
  "Babolat": ["Pure Aero", "Pure Drive", "Pure Strike"],
  "Head": ["Speed", "Radical", "Prestige", "Gravity", "Extreme"],
  "Yonex": ["Ezone", "Vcore", "Percept"],
  "Tecnifibre": ["T-Fight", "TF40", "Tempo"],
  "Prince": ["Phantom", "Tour", "Twistpower"],
  "Dunlop": ["CX", "SX", "FX"],
  "Other": ["אחר"],
};

const stringTypes = [
  { value: 'polyester', label: 'פוליאסטר (Polyester)' },
  { value: 'multifilament', label: 'מולטיפילמנט (Multifilament)' },
  { value: 'natural_gut', label: 'מעי טבעי (Natural Gut)' },
  { value: 'synthetic_gut', label: 'מעי סינטטי (Synthetic Gut)' },
  { value: 'hybrid', label: 'היברידי (Hybrid)' },
];

export default function EditProfile() {
  const [user, setUser] = useState({
    full_name: '',
    location_city: '',
    bio: ''
  });
  const [rackets, setRackets] = useState([]);
  const [deletedRacketIds, setDeletedRacketIds] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState(null);
  const { toast } = useToast();

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const userData = await User.me();
        setUser({
          full_name: userData.full_name || '',
          location_city: userData.location_city || '',
          bio: userData.bio || ''
        });

        try {
          const racketData = await Racket.filter({ user_id: userData.id });
          setRackets(racketData || []);
        } catch (racketError) {
          console.warn("Error loading rackets:", racketError);
          setRackets([]);
        }
      } catch (error) {
        console.error("Error loading profile data:", error);
        setError("שגיאה בטעינת נתוני הפרופיל");
        toast({ 
          title: "שגיאה", 
          description: "לא ניתן לטעון את נתוני הפרופיל",
          variant: "destructive" 
        });
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, [toast]);

  const handleUserChange = (field, value) => {
    setUser(prev => ({ ...prev, [field]: value }));
  };

  const handleRacketChange = (index, field, value) => {
    const newRackets = [...rackets];
    if (!newRackets[index]) {
      newRackets[index] = {};
    }
    newRackets[index] = { ...newRackets[index], [field]: value };
    if (field === 'brand') {
      newRackets[index].model = ''; // Reset model when brand changes
    }
    setRackets(newRackets);
  };

  const addRacket = () => {
    if (rackets.length >= 3) {
      toast({ title: "ניתן להוסיף עד 3 מחבטים", variant: "destructive" });
      return;
    }
    setRackets([...rackets, { 
      role: 'secondary', 
      brand: '', 
      model: '', 
      string_type: '', 
      tension_kg: '' 
    }]);
  };

  const deleteRacket = (index) => {
    const racketToDelete = rackets[index];
    if (racketToDelete?.id) {
      setDeletedRacketIds([...deletedRacketIds, racketToDelete.id]);
    }
    setRackets(rackets.filter((_, i) => i !== index));
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const currentUser = await User.me();
      
      // Update user info
      await User.update(currentUser.id, {
        full_name: user.full_name,
        location_city: user.location_city,
        bio: user.bio,
      });

      // Update/Create rackets
      for (const racket of rackets) {
        if (racket.id) {
          // Update existing racket
          const updateData = { ...racket, user_id: currentUser.id };
          if (updateData.tension_kg) {
            updateData.tension_kg = Number(updateData.tension_kg);
          }
          await Racket.update(racket.id, updateData);
        } else if (racket.brand && racket.model) {
          // Create new racket only if brand and model are provided
          const createData = { ...racket, user_id: currentUser.id };
          if (createData.tension_kg) {
            createData.tension_kg = Number(createData.tension_kg);
          }
          await Racket.create(createData);
        }
      }

      // Delete rackets
      for (const racketId of deletedRacketIds) {
        try {
          await Racket.delete(racketId);
        } catch (deleteError) {
          console.warn("Error deleting racket:", deleteError);
        }
      }
      setDeletedRacketIds([]);
      
      toast({ 
        title: "הפרופיל עודכן בהצלחה!", 
        description: "השינויים נשמרו." 
      });

    } catch (error) {
      console.error("Error saving profile:", error);
      toast({ 
        title: "שגיאה בשמירת הפרופיל", 
        description: "נסה שוב מאוחר יותר",
        variant: "destructive" 
      });
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return <TennisLoader message="טוען פרופיל לעריכה..." />;
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 p-4 md:p-8 flex items-center justify-center" dir="rtl">
        <Card className="max-w-md w-full">
          <CardContent className="text-center p-8">
            <h2 className="text-2xl font-bold text-red-600 mb-4">שגיאה</h2>
            <p className="text-gray-600 mb-4">{error}</p>
            <Button onClick={() => window.location.reload()}>
              נסה שוב
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8" dir="rtl">
      <div className="max-w-4xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900">עריכת פרופיל</h1>
          <p className="text-lg text-gray-600">עדכן את הפרטים והציוד שלך</p>
        </header>

        <div className="space-y-8">
          {/* User Details Card */}
          <Card>
            <CardHeader><CardTitle>פרטים אישיים</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="full_name">שם מלא</Label>
                <Input 
                  id="full_name" 
                  value={user.full_name || ''} 
                  onChange={(e) => handleUserChange('full_name', e.target.value)} 
                />
              </div>
              <div>
                <Label htmlFor="location_city">עיר</Label>
                <Input 
                  id="location_city" 
                  value={user.location_city || ''} 
                  onChange={(e) => handleUserChange('location_city', e.target.value)} 
                />
              </div>
              <div>
                <Label htmlFor="bio">קצת עליי</Label>
                <Textarea 
                  id="bio" 
                  value={user.bio || ''} 
                  onChange={(e) => handleUserChange('bio', e.target.value)} 
                  className="h-24" 
                />
              </div>
            </CardContent>
          </Card>

          {/* Rackets Card */}
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle>המחבטים שלי</CardTitle>
                <Button variant="outline" size="sm" onClick={addRacket}>
                  <PlusCircle className="ml-2 w-4 h-4" />
                  הוסף מחבט
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {rackets.length === 0 ? (
                <div className="text-center text-gray-500 py-8">
                  <p>עדיין לא הגדרת מחבטים</p>
                  <Button variant="outline" onClick={addRacket} className="mt-4">
                    <PlusCircle className="ml-2 w-4 h-4" />
                    הוסף מחבט ראשון
                  </Button>
                </div>
              ) : (
                rackets.map((racket, index) => (
                  <motion.div
                    key={racket.id || `racket-${index}`}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-4 border rounded-lg bg-gray-50/50 space-y-4"
                  >
                    <div className="flex justify-between items-center">
                      <h4 className="font-semibold">מחבט {index + 1}</h4>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="text-red-500 hover:text-red-700" 
                        onClick={() => deleteRacket(index)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label>סוג</Label>
                        <Select 
                          value={racket.role || 'secondary'} 
                          onValueChange={(v) => handleRacketChange(index, 'role', v)}
                        >
                          <SelectTrigger><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="primary">ראשי</SelectItem>
                            <SelectItem value="secondary">משני</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label>מותג</Label>
                        <Select 
                          value={racket.brand || ''} 
                          onValueChange={(v) => handleRacketChange(index, 'brand', v)}
                        >
                          <SelectTrigger><SelectValue placeholder="בחר מותג" /></SelectTrigger>
                          <SelectContent>
                            {Object.keys(racketData).map(brand => (
                              <SelectItem key={brand} value={brand}>{brand}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label>דגם</Label>
                        <Select 
                          value={racket.model || ''} 
                          onValueChange={(v) => handleRacketChange(index, 'model', v)} 
                          disabled={!racket.brand}
                        >
                          <SelectTrigger><SelectValue placeholder="בחר דגם" /></SelectTrigger>
                          <SelectContent>
                            {racket.brand && racketData[racket.brand]?.map(model => (
                              <SelectItem key={model} value={model}>{model}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label>סוג גידים (אופציונלי)</Label>
                        <Select 
                          value={racket.string_type || ''} 
                          onValueChange={(v) => handleRacketChange(index, 'string_type', v)}
                        >
                          <SelectTrigger><SelectValue placeholder="בחר סוג גידים" /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value={null}>בלי גידים</SelectItem>
                            {stringTypes.map(type => (
                              <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label>מתח שזירה בק"ג (אופציונלי)</Label>
                        <Input 
                          type="number" 
                          value={racket.tension_kg || ''} 
                          onChange={(e) => handleRacketChange(index, 'tension_kg', e.target.value)} 
                          placeholder="24"
                          min="18"
                          max="30"
                        />
                      </div>
                    </div>
                  </motion.div>
                ))
              )}
            </CardContent>
          </Card>
        </div>

        {/* Save Button */}
        <div className="mt-8 flex justify-end">
          <Button size="lg" onClick={handleSave} disabled={isSaving}>
            {isSaving ? (
              <>
                <motion.div 
                  animate={{ rotate: 360 }} 
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }} 
                  className="w-4 h-4 border-2 border-white border-t-transparent rounded-full ml-2" 
                />
                שומר...
              </>
            ) : (
              <>
                <Save className="ml-2 w-5 h-5" />
                שמור שינויים
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}