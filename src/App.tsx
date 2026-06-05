/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter as Router, Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { Home, Compass, PlusSquare, MessageCircle, User, BrainCircuit } from 'lucide-react';
import HomeFeed from './pages/HomeFeed';
import Onboarding from './pages/Onboarding';
import Explore from './pages/Explore';
import RecordCreate from './pages/RecordCreate';
import ChatScreen from './pages/ChatScreen';
import Profile from './pages/Profile';
import AIAssistant from './components/AIAssistant';
import { AuthProvider, useAuth } from './context/AuthContext';
import { VideoProvider } from './context/VideoContext';

function BottomNav() {
  const navigate = useNavigate();
  const location = useLocation();

  const navItems = [
    { icon: Home, path: '/', label: 'Home' },
    { icon: Compass, path: '/explore', label: 'Explore' },
    { icon: PlusSquare, path: '/create', label: 'Create' },
    { icon: MessageCircle, path: '/chat', label: 'Chat' },
    { icon: User, path: '/profile', label: 'Profile' },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 glass h-16 flex items-center justify-around px-4 z-50 rounded-t-3xl border-t border-white/10">
      {navItems.map((item) => {
        const isActive = location.pathname === item.path;
        return (
          <button
            key={item.path}
            onClick={() => navigate(item.path)}
            className={`flex flex-col items-center justify-center space-y-1 transition-all duration-300 ${
              isActive ? 'text-neon-pink scale-110' : 'text-white/60'
            }`}
          >
            <item.icon size={24} strokeWidth={isActive ? 2.5 : 2} />
          </button>
        );
      })}
    </nav>
  );
}

function MainLayoutContent() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#050505]">
        <div className="relative">
          <motion.div 
            animate={{ rotate: 360 }}
            transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
            className="w-24 h-24 rounded-full border-2 border-dashed border-neon-pink"
          />
          <div className="absolute inset-0 flex items-center justify-center">
            <BrainCircuit className="text-neon-pink animate-pulse" size={32} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-[#050505] p-4">
      {/* Mobile Frame */}
      <div className="relative w-full max-w-[430px] h-[850px] bg-black rounded-[50px] overflow-hidden shadow-[0_0_100px_rgba(106,0,255,0.15)] border-[8px] border-[#151515]">
        {/* Notch */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-40 h-8 bg-[#151515] rounded-b-3xl z-[60] flex items-center justify-center gap-4">
          <div className="w-2 h-2 rounded-full bg-white/5" />
          <div className="w-12 h-1 rounded-full bg-white/10" />
        </div>

        <div className="relative h-full w-full cinematic-bg overflow-hidden flex flex-col pt-4">
          <div className="flex-1 overflow-hidden relative">
            <AnimatePresence mode="wait">
              {!user ? (
                <Routes>
                  <Route path="*" element={<Onboarding />} />
                </Routes>
              ) : (
                <Routes>
                  <Route path="/" element={<HomeFeed />} />
                  <Route path="/explore" element={<Explore />} />
                  <Route path="/create" element={<RecordCreate />} />
                  <Route path="/chat" element={<ChatScreen />} />
                  <Route path="/profile" element={<Profile />} />
                  <Route path="/notifications" element={<PlaceholderPage name="Notifications" />} />
                  <Route path="/settings" element={<PlaceholderPage name="Settings" />} />
                </Routes>
              )}
            </AnimatePresence>
          </div>
          {user && <BottomNav />}
          {user && <AIAssistant />}
        </div>
      </div>
    </div>
  );
}

function PlaceholderPage({ name }: { name: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="h-full w-full flex items-center justify-center flex-col space-y-4 p-8 text-center"
    >
      <h2 className="text-4xl font-display uppercase tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-neon-pink to-neon-purple">
        {name}
      </h2>
      <p className="text-white/40 font-light max-w-xs">
        This futuristic module is currently being calibrated AI protocols. Check back soon.
      </p>
      <div className="glass p-6 rounded-2xl w-full max-w-sm">
        <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-neon-pink"
            initial={{ width: "0%" }}
            animate={{ width: "65%" }}
            transition={{ duration: 2, repeat: Infinity, repeatType: "reverse" }}
          />
        </div>
        <p className="mt-2 text-[10px] uppercase tracking-tighter text-white/20">Syncing with VibeChain Network...</p>
      </div>
    </motion.div>
  );
}

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <VideoProvider>
          <MainLayoutContent />
        </VideoProvider>
      </AuthProvider>
    </Router>
  );
}
