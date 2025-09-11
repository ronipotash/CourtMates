
import React, { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Court } from "@/api/entities";
import { User } from "@/api/entities";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  MapPin, 
  Search, 
  Filter, 
  Star,
  Clock,
  Wifi,
  Car,
  Lightbulb,
  Droplets,
  Map,
  List,
  Navigation
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function Courts() {
  const [courts, setCourts] = useState([]);
  const [filteredCourts, setFilteredCourts] = useState([]);
  const [user, setUser] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSurface, setSelectedSurface] = useState('all');
  const [selectedSport, setSelectedSport] = useState('all'); // New state for sport type
  const [priceRange, setPriceRange] = useState('all');
  const [viewMode, setViewMode] = useState('list');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const userData = await User.me();
      setUser(userData);
      
      const courtData = await Court.list('-rating', 50);
      setCourts(courtData);
    } catch (error) {
      console.error("Error loading courts:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const filterCourts = useCallback(() => {
    let filtered = courts;

    // Text search
    if (searchQuery) {
      filtered = filtered.filter(court => 
        court.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        court.city.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Sport filter
    if (selectedSport !== 'all') {
      filtered = filtered.filter(court => court.sport_type === selectedSport);
    }

    // Surface filter
    if (selectedSurface !== 'all') {
      filtered = filtered.filter(court => court.surface === selectedSurface);
    }

    // Price filter
    if (priceRange !== 'all') {
      const [min, max] = priceRange.split('-').map(Number);
      filtered = filtered.filter(court => {
        const price = court.price_per_hour;
        return max ? price >= min && price <= max : price >= min;
      });
    }

    setFilteredCourts(filtered);
  }, [courts, searchQuery, selectedSurface, selectedSport, priceRange]);

  useEffect(() => {
    filterCourts();
  }, [filterCourts]);

  const locale = user?.locale || 'he';
  const isRTL = locale === 'he';

  const t = (key) => {
    const translations = {
      find_courts: { he: "מצא מגרשים", en: "Find Courts" },
      search_placeholder: { he: "חפש מגרשים או עיר...", en: "Search courts or city..." },
      all_sports: { he: "כל הספורטים", en: "All Sports" },
      tennis: { he: "טניס", en: "Tennis" },
      padel: { he: "פאדל", en: "Padel" },
      pickleball: { he: "פיקלבול", en: "Pickleball" },
      all_surfaces: { he: "כל המשטחים", en: "All Surfaces" },
      hard: { he: "קשיח", en: "Hard" },
      clay: { he: "חימר", en: "Clay" },
      grass: { he: "דשא", en: "Grass" },
      indoor: { he: "פנים", en: "Indoor" },
      artificial_grass: { he: "דשא מלאכותי", en: "Artificial Grass" },
      concrete: { he: "בטון", en: "Concrete" },
      all_prices: { he: "כל המחירים", en: "All Prices" },
      budget: { he: "עד ₪80", en: "Up to ₪80" },
      moderate: { he: "₪80-150", en: "₪80-150" },
      premium: { he: "₪150+", en: "₪150+" },
      list_view: { he: "רשימה", en: "List" },
      map_view: { he: "מפה", en: "Map" },
      per_hour: { he: "לשעה", en: "per hour" },
      book_now: { he: "הזמן עכשיו", en: "Book Now" },
      facilities: { he: "מתקנים", en: "Facilities" },
      lighting: { he: "תאורה", en: "Lighting" },
      parking: { he: "חניה", en: "Parking" },
      showers: { he: "מקלחות", en: "Showers" },
      wifi: { he: "WiFi", en: "WiFi" },
      no_courts: { he: "לא נמצאו מגרשים", en: "No courts found" },
      open_hours: { he: "שעות פתיחה", en: "Open Hours" },
      courts_found: { he: "מגרשים נמצאו", en: "courts found" },
      map_coming_soon: { he: "תצוגת מפה בקרוב", en: "Map View Coming Soon" },
      map_description: { he: "מפה אינטראקטיבית עם מיקומי מגרשים תהיה זמינה בעדכון הבא.", en: "Interactive map with court locations will be available in the next update." }
    };
    return translations[key]?.[locale] || key;
  };

  const getFacilityIcon = (facility) => {
    const icons = {
      lighting: Lightbulb,
      parking: Car,
      showers: Droplets,
      wifi: Wifi
    };
    return icons[facility.toLowerCase()] || Clock;
  };

  // New function for sport type icons
  const getSportIcon = (sportType) => {
    switch(sportType) {
      case 'tennis': return '🎾';
      case 'padel': return '🏓';
      case 'pickleball': return '🏸';
      default: return '🎾'; // Default to tennis if unknown
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.07,
        delayChildren: 0.2
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30, scale: 0.95 },
    show: { opacity: 1, y: 0, scale: 1, transition: { type: 'spring', stiffness: 100 } }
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
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="text-center"
        >
          <h1 className="text-4xl font-heading font-bold gold-accent mb-2">{t('find_courts')}</h1>
          <p className="text-muted-foreground text-lg">Discover tennis, padel & pickleball courts near you</p>
        </motion.div>

        {/* Search and Filters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="vintage-card rounded-xl p-6"
        >
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            {/* Search */}
            <div className="relative md:col-span-2">
              <Search className="absolute ltr:left-3 rtl:right-3 top-3 h-5 w-5 text-muted-foreground" />
              <Input
                placeholder={t('search_placeholder')}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="ltr:pl-10 rtl:pr-10 h-12 bg-input border-border focus:ring-accent"
              />
            </div>

            {/* Sport Filter */}
            <Select value={selectedSport} onValueChange={setSelectedSport}>
              <SelectTrigger className="h-12 bg-input border-border focus:ring-accent">
                <SelectValue placeholder={t('all_sports')} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t('all_sports')}</SelectItem>
                <SelectItem value="tennis">{t('tennis')}</SelectItem>
                <SelectItem value="padel">{t('padel')}</SelectItem>
                <SelectItem value="pickleball">{t('pickleball')}</SelectItem>
              </SelectContent>
            </Select>

            {/* Surface Filter */}
            <Select value={selectedSurface} onValueChange={setSelectedSurface}>
              <SelectTrigger className="h-12 bg-input border-border focus:ring-accent">
                <SelectValue placeholder={t('all_surfaces')} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t('all_surfaces')}</SelectItem>
                <SelectItem value="hard">{t('hard')}</SelectItem>
                <SelectItem value="clay">{t('clay')}</SelectItem>
                <SelectItem value="grass">{t('grass')}</SelectItem>
                <SelectItem value="indoor">{t('indoor')}</SelectItem>
                <SelectItem value="artificial_grass">{t('artificial_grass')}</SelectItem>
                <SelectItem value="concrete">{t('concrete')}</SelectItem>
              </SelectContent>
            </Select>

            {/* Price Filter */}
            <Select value={priceRange} onValueChange={setPriceRange}>
              <SelectTrigger className="h-12 bg-input border-border focus:ring-accent">
                <SelectValue placeholder={t('all_prices')} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t('all_prices')}</SelectItem>
                <SelectItem value="0-80">{t('budget')}</SelectItem>
                <SelectItem value="80-150">{t('moderate')}</SelectItem>
                <SelectItem value="150-999">{t('premium')}</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </motion.div>

        {/* Courts List/Map */}
        <Tabs value={viewMode} onValueChange={setViewMode} className="space-y-4">
          <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Filter className="w-4 h-4" />
                  <span>{filteredCourts.length} {t('courts_found')}</span>
              </div>
              <TabsList className="bg-card border border-border">
                <TabsTrigger value="list">
                  <List className="w-4 h-4 ltr:mr-2 rtl:ml-2" />
                  {t('list_view')}
                </TabsTrigger>
                <TabsTrigger value="map">
                  <Map className="w-4 h-4 ltr:mr-2 rtl:ml-2" />
                  {t('map_view')}
                </TabsTrigger>
              </TabsList>
          </div>

          <TabsContent value="list">
              <AnimatePresence>
                <motion.div 
                  variants={containerVariants}
                  initial="hidden"
                  animate="show"
                  className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
                >
                  {filteredCourts.length > 0 ? (
                    filteredCourts.map((court) => (
                      <motion.div
                        key={court.id}
                        variants={itemVariants}
                        className="h-full"
                      >
                        <div className="vintage-card rounded-xl h-full flex flex-col group overflow-hidden transition-all duration-300 hover:shadow-2xl hover:-translate-y-1">
                          {/* Court Image */}
                          <div className="aspect-video relative overflow-hidden">
                            {court.image_url ? (
                              <img 
                                src={court.image_url} 
                                alt={court.name}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary to-secondary text-white">
                                <span className="text-5xl opacity-50">{getSportIcon(court.sport_type)}</span>
                              </div>
                            )}
                            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                            
                            <div className="absolute bottom-3 ltr:left-3 rtl:right-3 flex items-center gap-2">
                                <Badge 
                                  className="bg-card/80 text-foreground backdrop-blur-sm border-none shadow-md"
                                >
                                  {t(court.sport_type || 'tennis')}
                                </Badge>
                                
                                <Badge 
                                  className="bg-card/80 text-foreground backdrop-blur-sm border-none shadow-md"
                                >
                                  {t(court.surface)}
                                </Badge>
                            </div>
                            
                            <div className="absolute top-3 ltr:right-3 rtl:left-3 bg-card/80 backdrop-blur-sm rounded-full px-2 py-1 flex items-center gap-1 shadow-md">
                              <Star className="w-4 h-4 text-accent fill-current" />
                              <span className="text-sm font-medium text-foreground">{court.rating || 4.5}</span>
                            </div>
                          </div>

                          <div className="p-6 flex-grow flex flex-col">
                            <div className="space-y-4 flex-grow">
                              {/* Court Info */}
                              <div>
                                <h3 className="text-xl font-heading font-bold text-foreground mb-1">{court.name}</h3>
                                <div className="flex items-center gap-2 text-muted-foreground">
                                  <MapPin className="w-4 h-4" />
                                  <span className="text-sm">{court.city}</span>
                                </div>
                              </div>

                              {/* Hours */}
                              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                <Clock className="w-4 h-4" />
                                <span>{court.hours_open || '06:00'} - {court.hours_close || '22:00'}</span>
                              </div>

                              {/* Facilities */}
                              {court.facilities && court.facilities.length > 0 && (
                                <div className="flex flex-wrap gap-2">
                                  {court.facilities.slice(0, 4).map((facility) => {
                                    const IconComponent = getFacilityIcon(facility);
                                    return (
                                      <div key={facility} className="flex items-center gap-1 text-xs text-muted-foreground bg-muted/50 rounded-full px-2 py-1">
                                        <IconComponent className="w-3 h-3" />
                                        <span>{t(facility)}</span>
                                      </div>
                                    );
                                  })}
                                </div>
                              )}
                            </div>

                            {/* Price and Book Button */}
                            <div className="flex items-center justify-between pt-6 mt-4 border-t border-border">
                              <div>
                                <span className="text-2xl font-bold gold-accent">₪{court.price_per_hour}</span>
                                <span className="text-sm text-muted-foreground ltr:ml-1 rtl:mr-1">{t('per_hour')}</span>
                              </div>
                              <Link to={createPageUrl(`BookCourt?court=${court.id}`)}>
                                <Button className="btn-primary">
                                  {t('book_now')}
                                </Button>
                              </Link>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    ))
                  ) : (
                    <motion.div className="col-span-full text-center py-12 vintage-card rounded-xl"
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                    >
                      <MapPin className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
                      <p className="text-muted-foreground text-lg">{t('no_courts')}</p>
                    </motion.div>
                  )}
                </motion.div>
              </AnimatePresence>
            </TabsContent>

            <TabsContent value="map">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="vintage-card rounded-xl p-8 text-center"
              >
                <Map className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium text-foreground mb-2">{t('map_coming_soon')}</h3>
                <p className="text-muted-foreground">{t('map_description')}</p>
              </motion.div>
            </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
