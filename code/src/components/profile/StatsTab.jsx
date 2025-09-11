import React from "react";
import { Badge } from "@/components/ui/badge";
import { Award, Shield, BarChart, Settings, MapPin, Share2 } from "lucide-react";
import SkillLevelGuide from "@/components/profile/SkillLevelGuide";

// Updated component for individual stats with lighter colors
function StatItem({ icon: Icon, label, value, isRTL }) {
  return (
    <div className="flex items-center gap-4 p-4 rounded-lg bg-gray-50 border border-gray-200 shadow-sm">
      <div className="w-12 h-12 flex items-center justify-center bg-orange-100 rounded-full flex-shrink-0">
        <Icon className="w-6 h-6 text-orange-600" />
      </div>
      <div>
        <p className="text-sm font-medium text-gray-600">{label}</p>
        <p className="text-xl font-bold text-gray-900">{value}</p>
      </div>
    </div>
  );
}

export default function StatsTab({ user, t, isRTL }) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <StatItem icon={Award} label={t('singles_rating')} value={user?.rating_singles || 1200} isRTL={isRTL} />
        <StatItem icon={Shield} label={t('itn_rating')} value={isRTL ? `רמה ${user?.itn_rating || 'N/A'}` : `${user?.itn_rating || 'N/A'}`} isRTL={isRTL} />
        <StatItem icon={BarChart} label={t('reliability')} value={`${user?.reliability_score || 100}%`} isRTL={isRTL} />
        <StatItem icon={Settings} label={t('years_playing')} value={`${user?.years_playing || 0} ${isRTL ? 'שנים' : 'years'}`} isRTL={isRTL} />
        <StatItem icon={MapPin} label={t('location_city')} value={user?.location_city || t('not_specified')} isRTL={isRTL} />
        <StatItem icon={Share2} label={t('gender')} value={user?.gender ? t(user.gender) : t('not_specified')} isRTL={isRTL} />
      </div>
      <div className="pt-6 border-t border-gray-200">
        <h4 className="text-xl font-semibold text-gray-900 mb-4">{t('about_me_details')}</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-gray-700">
          <div><span className="font-medium text-gray-600">{t('age')}:</span> {user?.age || t('not_specified')}</div>
          <div><span className="font-medium text-gray-600">{t('height')}:</span> {user?.height ? `${user.height} cm` : t('not_specified')}</div>
          <div><span className="font-medium text-gray-600">{t('play_style')}:</span> {user?.play_style ? t(user.play_style) : t('not_specified')}</div>
          <div><span className="font-medium text-gray-600">{t('dominant_hand')}:</span> {user?.dominant_hand ? t(user.dominant_hand) : t('not_specified')}</div>
          <div><span className="font-medium text-gray-600">{t('fitness_level')}:</span> {user?.fitness_level ? t(user.fitness_level) : t('not_specified')}</div>
          <div><span className="font-medium text-gray-600">{t('availability')}:</span> {user?.availability_hours ? t(user.availability_hours) : t('not_specified')}</div>
          <div><span className="font-medium text-gray-600">{t('preferred_game_duration')}:</span> {user?.preferred_game_duration ? t(user.preferred_game_duration) : t('not_specified')}</div>
        </div>
      </div>
      <div className="pt-6 border-t border-gray-200">
        <h4 className="text-xl font-semibold text-gray-900 mb-4">{t('skill_level_guide_title')}</h4>
        <SkillLevelGuide />
      </div>
    </div>
  );
}