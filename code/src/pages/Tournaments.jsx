import React, { useState, useEffect } from 'react';
import { Tournament as TournamentEntity } from '@/api/entities';
import { User } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Trophy, Calendar, Users, ChevronsRight } from 'lucide-react';
import { motion } from 'framer-motion';
import TennisLoader from '@/components/ui/TennisLoader';

// Function to validate if an ID is a valid MongoDB ObjectId format
const isValidObjectId = (id) => {
  return /^[0-9a-fA-F]{24}$/.test(id);
};

export default function Tournaments() {
    const [tournaments, setTournaments] = useState([]);
    const [winners, setWinners] = useState({});
    const [isLoading, setIsLoading] = useState(true);
    const [user, setUser] = useState(null);
    const [error, setError] = useState(null);

    useEffect(() => {
        const loadData = async () => {
            try {
                setError(null);
                const userData = await User.me();
                setUser(userData);
                
                const tourneyData = await TournamentEntity.list('-start_date');
                setTournaments(tourneyData);

                // Get unique winner IDs that are valid ObjectIds
                const allWinnerIds = [
                    ...tourneyData.map(t => t.winner_id),
                    ...tourneyData.map(t => t.runner_up_id)
                ].filter(Boolean);
                
                const validWinnerIds = allWinnerIds.filter(id => isValidObjectId(id));
                
                console.log(`Found ${allWinnerIds.length} winner IDs, ${validWinnerIds.length} are valid ObjectIds`);
                
                if (validWinnerIds.length > 0) {
                    try {
                        const winnerData = await User.filter({ id: { $in: validWinnerIds } });
                        const winnerMap = winnerData.reduce((acc, w) => {
                            acc[w.id] = w.full_name;
                            return acc;
                        }, {});
                        setWinners(winnerMap);
                        console.log(`Loaded ${winnerData.length} winner profiles`);
                    } catch (userError) {
                        console.warn("Error loading winner data:", userError);
                        // Don't fail the whole page, just skip loading winner names
                        setWinners({});
                    }
                } else {
                    setWinners({});
                }
            } catch (error) {
                console.error("Error loading tournaments:", error);
                setError("אירעה שגיאה בטעינת הטורנירים. אנא רענן את הדף ונסה שוב.");
            } finally {
                setIsLoading(false);
            }
        };
        loadData();
    }, []);

    const locale = user?.locale || 'he';
    const isRTL = locale === 'he';

    const t = (key) => {
        const translations = {
            tournaments: { he: 'טורנירים', en: 'Tournaments' },
            upcoming: { he: 'בקרוב', en: 'Upcoming' },
            in_progress: { he: 'בתהליך', en: 'In Progress' },
            completed: { he: 'הסתיימו', en: 'Completed' },
            winner: { he: 'זוכה', en: 'Winner' },
            view_details: { he: 'פרטים נוספים', en: 'View Details' },
            no_tournaments: { he: 'אין טורנירים להצגה כרגע', en: 'No tournaments to display right now' },
            loading: { he: 'טוען טורנירים...', en: 'Loading tournaments...' },
            error_loading: { he: 'שגיאה בטעינת הנתונים', en: 'Error loading data' },
            try_again: { he: 'נסה שוב', en: 'Try Again' }
        };
        return translations[key]?.[locale] || key;
    };

    const filterTournaments = (status) => tournaments.filter(t => t.status === status);

    if (isLoading) {
        return <TennisLoader message={t('loading')} />;
    }

    if (error) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <Trophy className="w-16 h-16 mx-auto text-red-300 mb-4" />
                    <h2 className="text-xl font-bold text-gray-900 mb-2">{t('error_loading')}</h2>
                    <p className="text-gray-600 mb-4">{error}</p>
                    <Button onClick={() => window.location.reload()}>
                        {t('try_again')}
                    </Button>
                </div>
            </div>
        );
    }

    return (
        <div className={`p-4 md:p-8 ${isRTL ? 'rtl' : 'ltr'}`} dir={isRTL ? 'rtl' : 'ltr'}>
            <div className="max-w-7xl mx-auto">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center mb-12"
                >
                    <Trophy className="w-16 h-16 mx-auto text-amber-500 mb-4" />
                    <h1 className="text-4xl font-bold text-gray-900">{t('tournaments')}</h1>
                    <p className="text-gray-600 mt-2">הצטרף, התחרה וזכה בפרסים!</p>
                </motion.div>

                <Tabs defaultValue="upcoming" className="w-full">
                    <TabsList className="grid w-full grid-cols-3">
                        <TabsTrigger value="upcoming">{t('upcoming')}</TabsTrigger>
                        <TabsTrigger value="in_progress">{t('in_progress')}</TabsTrigger>
                        <TabsTrigger value="completed">{t('completed')}</TabsTrigger>
                    </TabsList>
                    
                    {['upcoming', 'in_progress', 'completed'].map(status => (
                        <TabsContent key={status} value={status}>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mt-8">
                                {filterTournaments(status).length > 0 ? filterTournaments(status).map((tourney, index) => (
                                    <motion.div
                                        key={tourney.id}
                                        initial={{ opacity: 0, y: 30 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: index * 0.1 }}
                                    >
                                        <Card className="h-full flex flex-col hover:shadow-2xl hover:-translate-y-2 transition-all duration-300">
                                            <CardHeader>
                                                {tourney.image_url && (
                                                    <img src={tourney.image_url} alt={tourney.name} className="w-full h-40 object-cover rounded-t-lg mb-4" />
                                                )}
                                                <CardTitle className="text-2xl font-bold">{tourney.name}</CardTitle>
                                                <Badge>{tourney.format}</Badge>
                                            </CardHeader>
                                            <CardContent className="flex-grow">
                                                <p className="text-gray-600 mb-4">{tourney.description}</p>
                                                <div className="flex items-center gap-2 text-sm text-gray-500">
                                                    <Calendar className="w-4 h-4" />
                                                    <span>{new Date(tourney.start_date).toLocaleDateString(isRTL ? 'he-IL' : 'en-US')}</span>
                                                </div>
                                            </CardContent>
                                            <CardFooter className="flex justify-between items-center">
                                                {status === 'completed' && tourney.winner_id && winners[tourney.winner_id] ? (
                                                    <div className="flex items-center gap-2 font-bold text-amber-600">
                                                        <Trophy className="w-5 h-5" />
                                                        {t('winner')}: {winners[tourney.winner_id]}
                                                    </div>
                                                ) : status === 'completed' && tourney.winner_id ? (
                                                    <div className="flex items-center gap-2 font-bold text-amber-600">
                                                        <Trophy className="w-5 h-5" />
                                                        {t('winner')}: מחזיק בתואר
                                                    </div>
                                                ) : (
                                                    <div /> // Placeholder for alignment
                                                )}
                                                <Button>
                                                    {t('view_details')} <ChevronsRight className="w-4 h-4 mr-2"/>
                                                </Button>
                                            </CardFooter>
                                        </Card>
                                    </motion.div>
                                )) : <p className="col-span-full text-center py-10 text-gray-500">{t('no_tournaments')}</p>}
                            </div>
                        </TabsContent>
                    ))}
                </Tabs>
            </div>
        </div>
    );
}