import { motion, AnimatePresence } from 'motion/react';
import { BrainCircuit, Sparkles, Zap } from 'lucide-react';
import { useState } from 'react';

export default function AIAssistant() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="fixed bottom-24 right-4 z-[60]">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            className="mb-4 w-64 glass p-4 rounded-2xl border-neon-pink/30 shadow-[0_0_30px_rgba(255,0,255,0.2)]"
          >
            <div className="flex items-center space-x-2 mb-3">
              <BrainCircuit className="text-neon-pink" size={18} />
              <span className="text-xs font-bold uppercase tracking-widest text-neon-pink">VibeAI Assistant</span>
            </div>
            
            <p className="text-[10px] text-white/60 mb-4 leading-relaxed">
              I'm analyzing your interactions to craft a unique digital reality. 
              Currently syncing with your vibe-profile...
            </p>

            <div className="space-y-2">
              <VibeStat label="Atmospheric Resonance" value={82} />
              <VibeStat label="Cinematic Alignment" value={95} />
            </div>

            <button className="mt-4 w-full py-2 bg-neon-pink text-white text-[10px] uppercase font-bold tracking-widest rounded-lg neon-glow">
              Optimize My Feed
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setIsOpen(!isOpen)}
        className="w-14 h-14 rounded-full bg-gradient-to-tr from-neon-pink to-neon-purple flex items-center justify-center text-white shadow-lg neon-glow relative overflow-hidden"
      >
        <motion.div
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="absolute inset-0 bg-white/20"
        />
        <Sparkles size={24} />
      </motion.button>
    </div>
  );
}

function VibeStat({ label, value }: { label: string; value: number }) {
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-[8px] uppercase tracking-tighter text-white/40">
        <span>{label}</span>
        <span>{value}%</span>
      </div>
      <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${value}%` }}
          className="h-full bg-neon-pink"
        />
      </div>
    </div>
  );
}
