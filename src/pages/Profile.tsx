import { useAuth } from '../context/AuthContext';
import { motion } from 'motion/react';
import { Network, LogOut, Award, Grid, Heart, Shield, Sparkles } from 'lucide-react';

const STATIC_HIGHLIGHTS = [
  { id: 'h1', thumbnail: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?auto=format&fit=crop&q=80&w=400', views: '2.5k' },
  { id: 'h2', thumbnail: 'https://images.unsplash.com/photo-1614850523296-d8c1af93d400?auto=format&fit=crop&q=80&w=400', views: '1.2k' },
  { id: 'h3', thumbnail: 'https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&q=80&w=400', views: '840' },
];

export default function Profile() {
  const { profile, logout } = useAuth();

  // If profile is not loaded or null, show basic placeholders
  const userProfile = profile || {
    username: 'quantum_ghost',
    avatar: 'https://i.pravatar.cc/150?u=quantum_ghost',
    bio: 'Resonating into a new digital epoch inside VibeChain.',
    vibes: 100,
  };

  return (
    <div className="h-full w-full overflow-y-auto pb-24 p-6 text-white no-scrollbar">
      {/* Top Protocol Status Bar */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center space-x-2">
          <Shield size={14} className="text-neon-pink" />
          <span className="text-[10px] font-black uppercase tracking-widest text-white/50">Secure Sync Verified</span>
        </div>
        <button
          onClick={logout}
          className="p-2 glass hover:bg-red-500/15 hover:text-red-500 transition-all rounded-xl flex items-center space-x-2 text-[10px] uppercase font-bold tracking-widest text-white/60"
        >
          <LogOut size={12} />
          <span>Exit Session</span>
        </button>
      </div>

      {/* Profiler Card */}
      <div className="text-center space-y-4 mb-8">
        <div className="relative w-28 h-28 mx-auto">
          <div className="absolute inset-0 bg-gradient-to-tr from-neon-pink to-neon-purple rounded-full blur animate-pulse" />
          <div className="relative w-full h-full rounded-full border-4 border-black overflow-hidden bg-zinc-900">
            <img src={userProfile.avatar} alt={userProfile.username} className="w-full h-full object-cover" />
          </div>
          <div className="absolute -bottom-1 -right-1 p-2 bg-gradient-to-t from-neon-pink to-neon-purple rounded-full shadow-lg border-2 border-black">
            <Sparkles size={12} className="text-white animate-spin-slow" />
          </div>
        </div>

        <div className="space-y-1">
          <h2 className="text-xl font-display uppercase tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-white to-white/70">
            @{userProfile.username}
          </h2>
          <span className="text-[10px] uppercase tracking-wider text-neon-pink bg-neon-pink/10 px-3 py-1 rounded-full border border-neon-pink/20 inline-block font-mono">
            Vibe Score: {userProfile.vibes} GigaVibes
          </span>
        </div>

        <p className="text-xs text-white/50 max-w-xs mx-auto leading-relaxed">
          {userProfile.bio}
        </p>
      </div>

      {/* Stats Deck */}
      <div className="grid grid-cols-3 gap-3 mb-8">
        <div className="glass p-3 rounded-2xl text-center border-white/5">
          <span className="text-sm font-black text-white block">14.2k</span>
          <span className="text-[8px] uppercase tracking-widest text-white/30 font-bold block mt-1">Consensus</span>
        </div>
        <div className="glass p-3 rounded-2xl text-center border-white/5">
          <span className="text-sm font-black text-white block">840</span>
          <span className="text-[8px] uppercase tracking-widest text-white/30 font-bold block mt-1">Stems</span>
        </div>
        <div className="glass p-3 rounded-2xl text-center border-white/5">
          <span className="text-sm font-black text-white block">98%</span>
          <span className="text-[8px] uppercase tracking-widest text-white/30 font-bold block mt-1">Coherence</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="space-y-4">
        <div className="flex items-center justify-between border-b border-white/5 pb-2">
          <div className="flex items-center space-x-2 text-neon-pink border-b-2 border-neon-pink pb-2 px-2">
            <Grid size={14} />
            <span className="text-[10px] uppercase tracking-widest font-black">Interactive Stems</span>
          </div>
          <div className="flex items-center space-x-2 text-white/30 hover:text-white/60 transition-all pb-2 px-2">
            <Heart size={14} />
            <span className="text-[10px] uppercase tracking-widest font-bold">Consensus LIKED</span>
          </div>
        </div>

        {/* Video Grid Highlights */}
        <div className="grid grid-cols-3 gap-2">
          {STATIC_HIGHLIGHTS.map((h) => (
            <div key={h.id} className="relative aspect-square rounded-xl overflow-hidden glass border-white/5 group">
              <img src={h.thumbnail} className="w-full h-full object-cover transition-transform group-hover:scale-110 duration-300" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-2">
                <span className="text-[8px] text-white/80 font-mono tracking-tighter">{h.views} Views</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
