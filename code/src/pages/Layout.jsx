

import React, { useState, useEffect, useCallback } from "react";
import { Link, useLocation } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { User } from "@/api/entities";
import {
  Home as HomeIcon,
  Users as FriendsIcon, // Changed icon for friends
  MapPin,
  UserCircle,
  Sun,
  Moon,
  Menu,
  Trophy,
  UserPlus, // Icon for Game Finder
  Zap,     // New import for QuickMatch
  Heart    // New import for PlayerMatcher
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Toaster } from "@/components/ui/sonner"; // Fixed import

const navigationItems = [
  { title: { he: "בית", en: "Home" }, url: "Home", icon: HomeIcon },
  { title: { he: "מגרשים", en: "Courts" }, url: "Courts", icon: MapPin },
  { title: { he: "מצא משחק", en: "Game Finder" }, url: "GameFinder", icon: UserPlus }, // Changed icon
  { title: { he: "חברים", en: "Friends" }, url: "Friends", icon: FriendsIcon }, // New Friends page
  { title: { he: "טורנירים", en: "Tournaments" }, url: "Tournaments", icon: Trophy },
  { title: { he: "פרופיל", en: "Profile" }, url: "Profile", icon: UserCircle },
];

export default function Layout({ children, currentPageName }) {
  const [user, setUser] = useState(null);
  const [isNight, setIsNight] = useState(() => {
    // טען את מצב הלילה מ-localStorage בתחילת הטעינה
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('courtmates-night-mode');
      return saved === 'true';
    }
    return false;
  });
  const [isNavOpen, setIsNavOpen] = useState(false);
  const location = useLocation();
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [prevPage, setPrevPage] = useState(location.pathname);

  useEffect(() => {
    const checkUser = async () => {
      try {
        const userData = await User.me();
        setUser(userData);
      } catch (e) {
        // not logged in
      }
    };
    checkUser();
  }, []);

  // שמור את מצב הלילה ב-localStorage כשהוא משתנה
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('courtmates-night-mode', isNight.toString());
    }
  }, [isNight]);

  useEffect(() => {
    if (location.pathname !== prevPage) {
      setIsTransitioning(true);
      const timer = setTimeout(() => {
        setPrevPage(location.pathname);
        setIsTransitioning(false);
      }, 460);
      return () => clearTimeout(timer);
    }
  }, [location.pathname, prevPage]);

  const locale = user?.locale || 'he';
  const isRTL = locale === 'he';

  // פונקציה לשינוי מצב הלילה
  const toggleNightMode = () => {
    setIsNight(!isNight);
  };

  // Theme colors
  const themeColors = isNight ? {
    bg: "#0E142A", surface: "#141B36", heading: "#F2E9D8", text: "#D7DCEB",
    accent: "#00D47E", border: "#35406A", gild: "#B8A161", court: "#1B9E6F",
    shadow: "rgba(0,0,0,.35)", clayMid: "#A24B3A"
  } : {
    bg: "#F6EFE7", surface: "#FFF8F0", heading: "#6B2E1F", text: "#27303F",
    accent: "#C55A2B", border: "#E1C1A2", gild: "#B89B5E", court: "#2E6B4E",
    shadow: "rgba(110,60,20,.18)", clayMid: "#C55A2B"
  };

  return (
    <div className={`font-sans ${isRTL ? 'rtl' : 'ltr'}`} dir={isRTL ? 'rtl' : 'ltr'} style={{ backgroundColor: themeColors.bg, color: themeColors.text, minHeight: '100vh' }}>
      <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;500;700&family=Inter:wght@300;400;500;600;700&display=swap');

        body {
          background-color: ${themeColors.bg} !important;
          color: ${themeColors.text} !important;
          font-family: 'Inter', sans-serif !important;
        }

        .font-heading {
          font-family: 'Playfair Display', serif !important;
          color: ${themeColors.heading} !important;
        }

        .vintage-card {
          background: ${themeColors.surface};
          border: 2px solid ${themeColors.gild};
          box-shadow: 0 10px 30px ${themeColors.shadow};
        }

        .glass-header {
          background: rgba(${isNight ? '20, 27, 54' : '255, 248, 240'}, 0.95);
          backdrop-filter: blur(20px);
          border-bottom: 1px solid ${themeColors.border};
        }

        /* Override shadcn styles */
        .bg-background { background-color: ${themeColors.bg} !important; }
        .text-foreground { color: ${themeColors.text} !important; }
        .bg-card { background-color: ${themeColors.surface} !important; }
        .border { border-color: ${themeColors.border} !important; }
      `}</style>

      {/* Background texture */}
      <div
        className="fixed inset-0 pointer-events-none opacity-10"
        style={{
          backgroundImage: isNight
            ? "url('https://www.transparenttextures.com/patterns/carbon-fibre.png')"
            : "url('https://www.transparenttextures.com/patterns/paper.png')",
          backgroundRepeat: 'repeat',
          backgroundSize: '200px'
        }}
      />

      <header className="glass-header sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-6 md:px-10 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link to={createPageUrl("Home")} className="flex items-center gap-3">
              <div
                className="w-9 h-9 rounded-full flex items-center justify-center"
                style={{
                  background: themeColors.accent,
                  boxShadow: `inset 0 0 0 2px ${themeColors.gild}`
                }}
              >
                🎾
              </div>
              <div className="font-heading text-xl font-bold">
                Court<span style={{ color: themeColors.gild }}>Mates</span>
              </div>
            </Link>
          </div>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-2">
            {navigationItems.map(item => {
              const isActive = location.pathname.includes(item.url);
              return (
                <Link key={item.url} to={createPageUrl(item.url)}>
                  <button
                    className="flex items-center gap-2 px-3 py-2 rounded-full border text-sm transition-all"
                    style={{
                      borderColor: themeColors.gild,
                      color: isActive ? '#fff' : themeColors.text,
                      background: isActive ? themeColors.accent : 'transparent',
                      fontWeight: isActive ? '600' : '400'
                    }}
                  >
                    <item.icon className="w-4 h-4" />
                    {item.title[locale]}
                  </button>
                </Link>
              );
            })}

            {/* Admin Settings Link - Only show for development */}
            <Link to={createPageUrl("AdminSettings")}>
              <button
                className="flex items-center gap-2 px-3 py-2 rounded-full border text-sm transition-all opacity-60 hover:opacity-100"
                style={{
                  borderColor: themeColors.border,
                  color: themeColors.text,
                  background: 'transparent'
                }}
              >
                ⚙️ Admin
              </button>
            </Link>

            <button
              onClick={toggleNightMode}
              className="ml-4 flex items-center gap-2 px-3 py-2 rounded-full border text-sm"
              style={{
                borderColor: themeColors.gild,
                color: themeColors.text,
                background: 'transparent'
              }}
            >
              {isNight ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              {isNight ? 'יום' : 'לילה'}
            </button>
          </nav>

          {/* Mobile Nav */}
          <div className="md:hidden">
            <Sheet open={isNavOpen} onOpenChange={setIsNavOpen}>
              <SheetTrigger asChild>
                <button className="p-2">
                  <Menu className="w-6 h-6" style={{ color: themeColors.heading }} />
                </button>
              </SheetTrigger>
              <SheetContent style={{ background: themeColors.surface, borderColor: themeColors.border }}>
                <nav className="flex flex-col gap-4 mt-8">
                  {navigationItems.map(item => (
                    <Link
                      key={item.url}
                      to={createPageUrl(item.url)}
                      onClick={() => setIsNavOpen(false)}
                      className="flex items-center gap-4 p-3 rounded-lg hover:bg-opacity-10"
                      style={{
                        color: themeColors.heading,
                        background: location.pathname.includes(item.url) ? `${themeColors.accent}20` : 'transparent'
                      }}
                    >
                      <item.icon className="w-5 h-5" />
                      <span className="text-lg">{item.title[locale]}</span>
                    </Link>
                  ))}

                  {/* Admin Settings in Mobile */}
                  <Link
                    to={createPageUrl("AdminSettings")}
                    onClick={() => setIsNavOpen(false)}
                    className="flex items-center gap-4 p-3 rounded-lg opacity-60"
                    style={{ color: themeColors.heading }}
                  >
                    <span className="w-5 h-5 text-center">⚙️</span>
                    <span className="text-lg">Admin</span>
                  </Link>

                  <button
                    onClick={toggleNightMode}
                    className="flex items-center gap-4 p-3 rounded-lg mt-4"
                    style={{ color: themeColors.heading }}
                  >
                    {isNight ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                    <span>{isNight ? 'מצב יום' : 'מצב לילה'}</span>
                  </button>
                </nav>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>

      {/* Page Transition */}
      <AnimatePresence>
        {isTransitioning && (
          <motion.div
            className="fixed inset-0 z-50 pointer-events-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
          >
            <motion.div
              className="absolute inset-0"
              initial={{ clipPath: "inset(0% 100% 0% 0%)" }}
              animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
              exit={{ clipPath: "inset(0% 100% 0% 0%)" }}
              transition={{ duration: 0.42, ease: [0.2, 0.8, 0.2, 1] }}
              style={{ background: themeColors.clayMid }}
            />
            <motion.div
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-24 rounded-full flex items-center justify-center text-4xl"
              style={{
                background: '#FFD700',
                boxShadow: `0 0 0 3px ${themeColors.gild} inset`,
                color: '#000'
              }}
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1.1, opacity: 1 }}
              exit={{ scale: 0.6, opacity: 0 }}
              transition={{ duration: 0.28, ease: 'easeOut' }}
            >
              🎾
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <main style={{ background: themeColors.bg }}>
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname + location.search}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
          >
            {React.cloneElement(children, { themeColors })}
          </motion.div>
        </AnimatePresence>
      </main>
      <Toaster />
      <footer
        className="mt-16 py-8 text-center"
        style={{
          borderTop: `1px solid ${themeColors.border}`,
          background: themeColors.surface,
          color: themeColors.text
        }}
      >
        <div className="max-w-6xl mx-auto px-6">
          <p className="text-sm opacity-70">
            © 2025 CourtMates • Designed with classic tennis aesthetics
          </p>
        </div>
      </footer>
    </div>
  );
}

