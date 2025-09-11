import React from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Clock, MapPin, User, Zap, Trophy } from "lucide-react";
import { motion } from "framer-motion";

export default function GameRequestCard({ request, creator, onAccept, currentUser, isRTL }) {

    const t = (key) => {
        const translations = {
            tennis: { he: "טניס", en: "Tennis" },
            padel: { he: "פאדל", en: "Padel" },
            pickleball: { he: "פיקלבול", en: "Pickleball" },
            singles: { he: "יחידים", en: "Singles" },
            doubles: { he: "זוגות", en: "Doubles" },
            accept_challenge: { he: "קבל אתגר", en: "Accept Challenge" },
            my_request: { he: "הבקשה שלי", en: "My Request" },
            level: { he: "רמה", en: "Level" },
            minutes: { he: "דקות", en: "minutes" }
        };
        return translations[key]?.[isRTL ? 'he' : 'en'] || key;
    };

    const isOwnRequest = request.creator_id === currentUser.id;

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
        >
            <Card className="hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                    <div className="flex flex-col sm:flex-row items-start gap-6">
                        <div className="flex-1 space-y-4">
                            <div className="flex items-center gap-4">
                                <Avatar className="w-12 h-12 border-2 border-orange-200">
                                    <AvatarImage src={creator?.profile_image} alt={creator?.full_name} />
                                    <AvatarFallback>{creator?.full_name?.[0]}</AvatarFallback>
                                </Avatar>
                                <div>
                                    <p className="font-bold text-lg text-gray-900">{creator?.full_name}</p>
                                    <div className="flex items-center gap-1 text-sm text-gray-600">
                                        <Trophy className="w-4 h-4 text-yellow-500"/>
                                        <span>{t('level')} {creator?.itn_rating}</span>
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-center gap-2 text-gray-700">
                                <Clock className="w-5 h-5 text-orange-500" />
                                <p className="font-medium">
                                    {new Date(request.game_time).toLocaleDateString(isRTL ? 'he-IL' : 'en-US', { weekday: 'long', day: 'numeric', month: 'long' })}
                                    {' • '}
                                    {new Date(request.game_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </p>
                            </div>
                            <div className="flex items-center gap-2 text-gray-700">
                                <MapPin className="w-5 h-5 text-green-500" />
                                <p className="font-medium">{request.location_city}{request.court_name ? `, ${request.court_name}`: ''}</p>
                            </div>
                             {request.notes && <p className="text-sm text-gray-500 italic">"{request.notes}"</p>}
                        </div>
                        <div className="w-full sm:w-auto flex flex-col items-center justify-between gap-4">
                            <div className="flex flex-wrap gap-2">
                                <Badge variant="secondary">{t(request.sport_type)}</Badge>
                                <Badge variant="secondary">{t(request.match_type)}</Badge>
                                <Badge variant="secondary">{request.duration_minutes} {t('minutes')}</Badge>
                            </div>
                            <Button 
                                onClick={() => onAccept(request)} 
                                disabled={isOwnRequest}
                                className="w-full bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white"
                            >
                                <Zap className="w-4 h-4 me-2" />
                                {isOwnRequest ? t('my_request') : t('accept_challenge')}
                            </Button>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </motion.div>
    )
}