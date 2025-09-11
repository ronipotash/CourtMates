import Layout from "./Layout.jsx";

import Home from "./Home";

import Courts from "./Courts";

import Profile from "./Profile";

import Messages from "./Messages";

import Bookings from "./Bookings";

import Settings from "./Settings";

import BookCourt from "./BookCourt";

import QuickMatch from "./QuickMatch";

import Onboarding from "./Onboarding";

import Welcome from "./Welcome";

import GameFinder from "./GameFinder";

import PlayerCard from "./PlayerCard";

import Tournaments from "./Tournaments";

import AdminSettings from "./AdminSettings";

import EditProfile from "./EditProfile";

import Friends from "./Friends";

import PlayerMatcher from "./PlayerMatcher";

import { BrowserRouter as Router, Route, Routes, useLocation } from 'react-router-dom';

const PAGES = {
    
    Home: Home,
    
    Courts: Courts,
    
    Profile: Profile,
    
    Messages: Messages,
    
    Bookings: Bookings,
    
    Settings: Settings,
    
    BookCourt: BookCourt,
    
    QuickMatch: QuickMatch,
    
    Onboarding: Onboarding,
    
    Welcome: Welcome,
    
    GameFinder: GameFinder,
    
    PlayerCard: PlayerCard,
    
    Tournaments: Tournaments,
    
    AdminSettings: AdminSettings,
    
    EditProfile: EditProfile,
    
    Friends: Friends,
    
    PlayerMatcher: PlayerMatcher,
    
}

function _getCurrentPage(url) {
    if (url.endsWith('/')) {
        url = url.slice(0, -1);
    }
    let urlLastPart = url.split('/').pop();
    if (urlLastPart.includes('?')) {
        urlLastPart = urlLastPart.split('?')[0];
    }

    const pageName = Object.keys(PAGES).find(page => page.toLowerCase() === urlLastPart.toLowerCase());
    return pageName || Object.keys(PAGES)[0];
}

// Create a wrapper component that uses useLocation inside the Router context
function PagesContent() {
    const location = useLocation();
    const currentPage = _getCurrentPage(location.pathname);
    
    return (
        <Layout currentPageName={currentPage}>
            <Routes>            
                
                    <Route path="/" element={<Home />} />
                
                
                <Route path="/Home" element={<Home />} />
                
                <Route path="/Courts" element={<Courts />} />
                
                <Route path="/Profile" element={<Profile />} />
                
                <Route path="/Messages" element={<Messages />} />
                
                <Route path="/Bookings" element={<Bookings />} />
                
                <Route path="/Settings" element={<Settings />} />
                
                <Route path="/BookCourt" element={<BookCourt />} />
                
                <Route path="/QuickMatch" element={<QuickMatch />} />
                
                <Route path="/Onboarding" element={<Onboarding />} />
                
                <Route path="/Welcome" element={<Welcome />} />
                
                <Route path="/GameFinder" element={<GameFinder />} />
                
                <Route path="/PlayerCard" element={<PlayerCard />} />
                
                <Route path="/Tournaments" element={<Tournaments />} />
                
                <Route path="/AdminSettings" element={<AdminSettings />} />
                
                <Route path="/EditProfile" element={<EditProfile />} />
                
                <Route path="/Friends" element={<Friends />} />
                
                <Route path="/PlayerMatcher" element={<PlayerMatcher />} />
                
            </Routes>
        </Layout>
    );
}

export default function Pages() {
    return (
        <Router>
            <PagesContent />
        </Router>
    );
}