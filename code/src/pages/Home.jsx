
import React, { useState, useEffect } from "react";
import { User } from "@/api/entities";
import { Court } from "@/api/entities";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { motion, AnimatePresence } from "framer-motion";
import { MapPin } from "lucide-react";
import PlayerCard from '../components/cards/PlayerCard';
import CourtCard from '../components/cards/CourtCard';


function HeroSection({ themeColors, locale }) {
  const t = (key) => {
    const translations = {
      hero_title_1: { he: "מצא שותף.", en: "Find a partner." },
      hero_title_2: { he: "הזמן מגרש.", en: "Book a court." },
      hero_title_3: { he: "שחק טוב יותר.", en: "Play better." },
      hero_subtitle: { he: "קהילת טניס אלגנטית בהשראה וינטאג'. גלול שחקנים, תזמן משחקים ועקוב אחר הטופס שלך.", en: "Elegant, vintage‑inspired tennis community. Swipe players, schedule matches, and track your form." },
      find_match: { he: "בוא נמצא התאמה", en: "Find a Match" },
      see_players: { he: "צפה בשחקנים", en: "See Players" }
    };
    return translations[key]?.[locale] || key;
  };

  return (
    <div
      style={{
        background: `linear-gradient(180deg, ${themeColors.surface}, ${themeColors.bg})`,
        position: "relative"
      }}
    >
      <div className="max-w-6xl mx-auto px-6 md:px-10 py-28">
        <div className="max-w-3xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h1
              className="font-heading text-5xl md:text-7xl leading-tight font-bold mb-6"
              style={{ color: themeColors.heading }}
            >
              {t('hero_title_1')} {t('hero_title_2')} <span style={{ color: themeColors.accent }}>{t('hero_title_3')}</span>
            </h1>
            <p
              className="text-lg md:text-xl mb-10 leading-relaxed"
              style={{ color: themeColors.text, opacity: 0.8 }}
            >
              {t('hero_subtitle')}
            </p>
            <div className="flex gap-4 justify-center">
              <Link to={createPageUrl("GameFinder")}>
                <button
                  className="px-8 py-4 rounded-full text-white font-medium text-base shadow-lg hover:shadow-xl transition-all hover:scale-105"
                  style={{
                    background: themeColors.accent,
                    border: `2px solid ${themeColors.gild}`
                  }}
                >
                  {t('find_match')}
                </button>
              </Link>
              <Link to={createPageUrl("Courts")}>
                <button
                  className="px-8 py-4 rounded-full font-medium text-base border-2 hover:shadow-lg transition-all"
                  style={{
                    borderColor: themeColors.gild,
                    color: themeColors.text,
                    background: themeColors.surface
                  }}
                >
                  {t('see_players')}
                </button>
              </Link>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

function Section({ themeColors, title, subtitle, children }) {
  return (
    <section className="max-w-6xl mx-auto px-6 md:px-10 py-16">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
      >
        <h2 className="font-heading text-4xl font-bold mb-3" style={{ color: themeColors.heading }}>
          {title}
        </h2>
        {subtitle && (
          <p className="text-lg mb-8" style={{ color: themeColors.text, opacity: 0.7 }}>
            {subtitle}
          </p>
        )}
        <div>{children}</div>
      </motion.div>
    </section>
  );
}

function CourtsGrid({ themeColors, courts, locale }) {
  // Group courts by city
  const courtsByCity = courts.reduce((acc, court) => {
    const city = court.city || 'אחר';
    if (!acc[city]) acc[city] = [];
    acc[city].push(court);
    return acc;
  }, {});

  const t = (key) => {
    const translations = {
      courts_in: { he: "מגרשים ב", en: "Courts in" },
      view_all_courts: { he: "צפה בכל המגרשים", en: "View All Courts" }
    };
    return translations[key]?.[locale] || key;
  };

  return (
    <div className="space-y-12">
      {Object.entries(courtsByCity).map(([city, cityCourts]) => (
        <div key={city}>
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-2xl font-heading font-bold" style={{ color: themeColors.heading }}>
              {t('courts_in')} {city}
            </h3>
            <span className="text-sm px-3 py-1 rounded-full" style={{
              background: themeColors.surface,
              border: `1px solid ${themeColors.border}`,
              color: themeColors.text
            }}>
              {cityCourts.length} מגרשים
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {cityCourts.map((court, index) => (
              <motion.div
                key={court.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
              >
                <CourtCard
                  court={court}
                  themeColors={themeColors}
                  locale={locale}
                />
              </motion.div>
            ))}
          </div>
        </div>
      ))}

      {/* View All Courts Link */}
      <div className="text-center mt-12">
        <Link to={createPageUrl("Courts")}>
          <button
            className="px-8 py-3 rounded-full text-lg font-medium border-2 hover:shadow-lg transition-all hover:scale-105"
            style={{
              borderColor: themeColors.gild,
              color: themeColors.text,
              background: 'transparent'
            }}
          >
            {t('view_all_courts')}
          </button>
        </Link>
      </div>
    </div>
  );
}

function SwipeRow({ themeColors, items, kind, locale }) {
  return (
    <motion.div
      className="flex gap-8 overflow-x-auto pb-6"
      drag="x"
      dragConstraints={{ left: -500, right: 0 }}
      style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
    >
      {kind === 'players'
        ? items.map(p => <PlayerCard key={p.id} themeColors={themeColors} player={p} locale={locale} />)
        : items.map(c => <CourtCard key={c.id} themeColors={themeColors} court={c} locale={locale} />)
      }
    </motion.div>
  );
}

export default function Home({ themeColors }) {
  const [players, setPlayers] = useState([]);
  const [courts, setCourts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        const userData = await User.me();
        setUser(userData);
        
        const users = await User.list('-created_date', 10);
        const courtsData = await Court.list('-created_date', 10);
        
        // Filter out current user from players list
        const filteredUsers = users.filter(u => userData && u.id !== userData.id);
        
        setPlayers(filteredUsers.map(u => ({
          id: u.id,
          name: u.full_name,
          age: u.age,
          rating: u.itn_rating,
          location: u.location_city,
          handed: u.dominant_hand || "right"
        })));
        
        setCourts(courtsData);
      } catch (error) {
        console.error("Error loading data:", error);
        // Set default user if not available
        setUser({ locale: 'he' });
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, []);

  const locale = user?.locale || 'he';

  const t = (key) => {
    const translations = {
      discover_players: { he: "גלה שחקנים", en: "Discover Players" },
      find_partner: { he: "מצא את השותף המושלם לטניס", en: "Find your perfect tennis partner" },
      premium_courts: { he: "מגרשים פרימיום", en: "Premium Courts" },
      finest_facilities: { he: "הזמן את מתקני הטניס הטובים ביותר", en: "Book the finest tennis facilities" },
      loading: { he: "טוען...", en: "Loading..." }
    };
    return translations[key]?.[locale] || key;
  };

  if (isLoading) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ background: themeColors?.bg || '#F6EFE7' }}
      >
        <div className="text-center">
          <div className="text-4xl mb-4">🎾</div>
          <div style={{ color: themeColors?.text || '#27303F' }}>{t('loading')}</div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ background: themeColors.bg }}>
      <HeroSection themeColors={themeColors} locale={locale} />

      <Section
        themeColors={themeColors}
        title={t('discover_players')}
        subtitle={t('find_partner')}
      >
        <SwipeRow themeColors={themeColors} items={players} kind="players" locale={locale} />
      </Section>

      <Section
        themeColors={themeColors}
        title={t('premium_courts')}
        subtitle={t('finest_facilities')}
      >
        <CourtsGrid themeColors={themeColors} courts={courts} locale={locale} />
      </Section>
    </div>
  );
}
