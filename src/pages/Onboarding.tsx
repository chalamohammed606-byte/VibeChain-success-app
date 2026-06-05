import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Play, ShieldAlert, Cpu, HeartHandshake } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Onboarding() {
  const { signInWithGoogle, tempLoginAsMock } = useAuth();
  const [activeStep, setActiveStep] = useState(0);
  const [usernameInput, setUsernameInput] = useState('');
  const [showCustomLogin, setShowCustomLogin] = useState(false);

  const slides = [
    {
      title: "VibeChain",
      tagline: "The Future of Synced Reality Streams",
      description: "Step into a hyper-dimensional social network designed for creative expression, chained storytelling, and immersive neural media flow.",
      element: (
        <div className="relative w-48 h-48 mx-auto flex items-center justify-center">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
            className="absolute inset-0 rounded-full border border-dashed border-neon-pink/40"
          />
          <motion.div
            animate={{ rotate: -360 }}
            transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
            className="absolute inset-4 rounded-full border border-dashed border-neon-purple/50"
          />
          <div className="absolute inset-8 rounded-full bg-gradient-to-tr from-neon-pink to-neon-purple opacity-30 blur-xl animate-pulse" />
          <motion.div
            animate={{ scale: [1, 1.08, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="z-10 bg-black/60 glass w-24 h-24 rounded-3xl flex items-center justify-center shadow-[0_0_30px_rgba(255,0,255,0.3)]"
          >
            <Sparkles size={40} className="text-neon-pink" />
          </motion.div>
        </div>
      )
    },
    {
      title: "Continue the Chain",
      tagline: "Collaborative Story Timelines",
      description: "Link your responses to ongoing vertical videos. Expand original concepts with side-stories, micro-vlogs, and generative loops.",
      element: (
        <div className="flex justify-center items-center space-x-3 h-48">
          {[1, 2, 3].map((step, idx) => (
            <motion.div
              key={step}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.2 }}
              className="w-14 h-28 rounded-2xl glass border-neon-purple/30 relative overflow-hidden flex items-end p-2 bg-gradient-to-t from-neon-purple/20 to-transparent"
            >
              <div className="absolute top-2 right-2 w-3 h-3 rounded-full bg-neon-pink shadow-[0_0_8px_rgba(255,0,255,1)]" />
              <span className="text-[9px] font-black tracking-widest text-white/50">PART 0{step}</span>
            </motion.div>
          ))}
        </div>
      )
    },
    {
      title: "Creative AI Core",
      tagline: "Prompt-driven Visual Engines",
      description: "Direct real-time cinemagraphic effects, filters, and sound architectures automatically updated by your daily interaction profiles.",
      element: (
        <div className="relative flex justify-center items-center h-48">
          <div className="glass p-4 rounded-2xl max-w-xs border-neon-pink/30 space-y-2 bg-black/40 shadow-[0_0_20px_rgba(255,0,255,0.1)]">
            <div className="flex items-center space-x-2 text-neon-pink">
              <Cpu size={14} />
              <span className="text-[10px] font-bold uppercase tracking-widest">Neural Render Engine</span>
            </div>
            <div className="text-[10px] text-white/60 font-mono text-left bg-black/60 p-2 rounded border border-white/5">
              &gt; vibechain.enhance_atmosphere()<br />
              &gt; render_cyberpunk_neon: success<br />
              &gt; current_vibe_index: 98.7%
            </div>
          </div>
        </div>
      )
    }
  ];

  return (
    <div className="h-full w-full flex flex-col justify-between p-8 bg-black text-white relative">
      {/* Background cinematic blur */}
      <div className="absolute top-10 left-10 w-48 h-48 bg-neon-pink/10 blur-[120px] rounded-full" />
      <div className="absolute bottom-10 right-10 w-48 h-48 bg-neon-purple/10 blur-[120px] rounded-full" />

      {/* Header Logo */}
      <div className="flex items-center justify-between z-10 pt-4">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-neon-pink to-neon-purple flex items-center justify-center shadow-lg">
            <Sparkles size={16} />
          </div>
          <span className="font-display tracking-[0.15em] text-lg uppercase bg-clip-text text-transparent bg-gradient-to-r from-white to-white/60">
            VibeChain
          </span>
        </div>
        <span className="text-[9px] uppercase tracking-widest text-[#9d00ff] font-bold">V 1.0.0</span>
      </div>

      {/* Carousel */}
      <div className="flex-1 flex flex-col justify-center z-10 py-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeStep}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
            className="text-center space-y-6"
          >
            {slides[activeStep].element}
            
            <div className="space-y-2 max-w-sm mx-auto">
              <h1 className="text-3xl font-display uppercase tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-white to-white/70">
                {slides[activeStep].title}
              </h1>
              <p className="text-xs uppercase tracking-widest text-neon-pink font-bold">
                {slides[activeStep].tagline}
              </p>
              <p className="text-xs text-white/50 font-light leading-relaxed px-4">
                {slides[activeStep].description}
              </p>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Bullet Progress Indicators */}
        <div className="flex justify-center space-x-2 mt-8">
          {slides.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setActiveStep(idx)}
              className={`h-1 rounded-full transition-all duration-300 ${
                activeStep === idx ? 'w-6 bg-neon-pink' : 'w-2 bg-white/20'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Action Buttons Section */}
      <div className="space-y-4 z-10 pb-4">
        {activeStep < slides.length - 1 ? (
          <button
            onClick={() => setActiveStep(prev => prev + 1)}
            className="w-full py-4 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center space-x-2 hover:bg-white/10 transition-all font-bold uppercase text-xs tracking-widest"
          >
            <span>Next Protocol</span>
            <Play size={12} fill="currentColor" />
          </button>
        ) : (
          <div className="space-y-3">
            {/* Real Google Login Action */}
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={signInWithGoogle}
              className="w-full py-4 bg-gradient-to-r from-neon-pink to-neon-purple rounded-2xl flex items-center justify-center space-x-3 hover:opacity-90 active:scale-95 transition-all text-xs font-black uppercase tracking-widest neon-glow shadow-lg text-white"
            >
              {/* Google stylized icon */}
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                <path d="M12.24 10.285V13.4h6.887c-.275 1.565-1.88 4.604-6.887 4.604-4.33 0-7.859-3.578-7.859-8s3.53-8 7.859-8c2.46 0 4.105 1.025 5.047 1.926l2.427-2.334C18.155 1.15 15.42 0 12.24 0 5.58 0 0 5.37 0 12s5.58 12 12.24 12c6.96 0 11.57-4.89 11.57-11.79 0-.795-.085-1.4-.195-1.925H12.24z"/>
              </svg>
              <span>Continue with Google</span>
            </motion.button>

            {/* Custom Login Drawer Toggle */}
            <div className="text-center">
              <button 
                onClick={() => setShowCustomLogin(!showCustomLogin)}
                className="text-[10px] uppercase font-bold text-white/30 tracking-widest hover:text-white/60 transition-all"
              >
                Or establish secure custom sandbox handle
              </button>
            </div>

            <AnimatePresence>
              {showCustomLogin && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="glass p-4 rounded-2xl border-white/5 space-y-3 bg-black/60"
                >
                  <input
                    type="text"
                    value={usernameInput}
                    onChange={(e) => setUsernameInput(e.target.value)}
                    placeholder="Enter Custom Handle..."
                    className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-white/30 text-xs focus:outline-none focus:border-neon-pink"
                  />
                  <button
                    onClick={() => tempLoginAsMock(usernameInput.trim() || "cyber_pioneer")}
                    className="w-full py-2 bg-white/10 rounded-xl text-[10px] uppercase font-bold tracking-wider hover:bg-white/20 transition-all"
                  >
                    Sync Profile Handle
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        <div className="flex items-center justify-center space-x-2 text-white/30 mt-4">
          <HeartHandshake size={12} />
          <span className="text-[8px] uppercase tracking-tighter">Secured via Quantum Cryptography</span>
        </div>
      </div>
    </div>
  );
}
