import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MessageSquare, Phone, Video, Send, ArrowLeft, Shield, Sparkles, Volume2 } from 'lucide-react';

const MOCK_CHATS = [
  { id: '1', name: 'cyber_vibe', status: 'Sync active', avatar: 'https://i.pravatar.cc/150?u=cyber_vibe', latest: 'Let’s link our next cyberpunk video chain!', time: '2m' },
  { id: '2', name: 'ai_artisan', status: 'Offline', avatar: 'https://i.pravatar.cc/150?u=ai_artisan', latest: 'The rendering algorithm finished perfectly.', time: '1h' },
  { id: '3', name: 'serene_digital', status: 'Sync active', avatar: 'https://i.pravatar.cc/150?u=serene_digital', latest: 'Just sent 500 vibes to your profile.', time: '5h' },
];

export default function ChatScreen() {
  const [activeChat, setActiveChat] = useState<any>(null);
  const [showCalling, setShowCalling] = useState(false);
  const [messageText, setMessageText] = useState('');
  const [messages, setMessages] = useState<any[]>([
    { sender: 'them', text: 'Hey, I saw your cosmic flow loop!' },
    { sender: 'them', text: 'Are you linking up for Part 03 of the Cyberpunk Origin chain?' },
    { sender: 'me', text: 'Absolutely! Writing the neural script optimizer draft right now.' }
  ]);

  const handleSendMessage = () => {
    if (!messageText.trim()) return;
    setMessages(prev => [...prev, { sender: 'me', text: messageText }]);
    setMessageText('');
  };

  return (
    <div className="h-full w-full bg-black text-white relative">
      <AnimatePresence>
        {!activeChat ? (
          /* CHATS LIST VIEW */
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="h-full flex flex-col p-6 pb-24"
          >
            <div className="mb-6">
              <h1 className="text-2xl font-display uppercase tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-neon-pink to-white">
                Quantum Channels
              </h1>
              <p className="text-[10px] uppercase text-white/30 tracking-widest">Secure point-to-point mesh</p>
            </div>

            <div className="space-y-4 overflow-y-auto no-scrollbar flex-1">
              {MOCK_CHATS.map((chat) => (
                <button
                  key={chat.id}
                  onClick={() => setActiveChat(chat)}
                  className="w-full glass p-4 rounded-2xl border-white/5 flex items-center justify-between hover:border-neon-purple/30 transition-all text-left bg-gradient-to-r hover:from-neon-purple/5 hover:to-transparent"
                >
                  <div className="flex items-center space-x-3">
                    <div className="relative">
                      <img src={chat.avatar} alt={chat.name} className="w-12 h-12 rounded-full border border-neon-purple/30" />
                      <div className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-black ${
                        chat.status === 'Sync active' ? 'bg-emerald-500' : 'bg-zinc-600'
                      }`} />
                    </div>
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="font-bold text-sm">@{chat.name}</span>
                        <span className="text-[8px] uppercase tracking-wider text-neon-pink bg-neon-pink/10 px-1.5 py-0.5 rounded">
                          Mesh 99%
                        </span>
                      </div>
                      <p className="text-xs text-white/50 truncate max-w-[180px] mt-1">{chat.latest}</p>
                    </div>
                  </div>
                  <span className="text-[10px] text-white/30 font-mono">{chat.time}</span>
                </button>
              ))}
            </div>
          </motion.div>
        ) : (
          /* INDIVIDUAL CHAT VIEW */
          <motion.div
            initial={{ x: 50, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 50, opacity: 0 }}
            className="h-full flex flex-col justify-between p-4 pb-24"
          >
            {/* Direct Channel Header */}
            <div className="glass p-4 rounded-2xl flex items-center justify-between border-white/5 bg-black/60 z-10">
              <div className="flex items-center space-x-3">
                <button onClick={() => setActiveChat(null)} className="text-white/60 p-1 hover:text-white">
                  <ArrowLeft size={18} />
                </button>
                <img src={activeChat.avatar} alt={activeChat.name} className="w-10 h-10 rounded-full border border-neon-pink/20" />
                <div>
                  <h2 className="font-bold text-xs">@{activeChat.name}</h2>
                  <span className="text-[8px] text-emerald-500 uppercase font-bold tracking-widest block">Active Sync</span>
                </div>
              </div>

              {/* Call Controls triggers hologram layout */}
              <div className="flex space-x-2">
                <button onClick={() => setShowCalling(true)} className="p-2 bg-white/5 hover:bg-white/10 rounded-xl text-neon-pink">
                  <Phone size={14} />
                </button>
                <button onClick={() => setShowCalling(true)} className="p-2 bg-white/5 hover:bg-white/10 rounded-xl text-neon-purple">
                  <Video size={14} />
                </button>
              </div>
            </div>

            {/* Message Area */}
            <div className="flex-1 overflow-y-auto py-4 space-y-4 px-2 no-scrollbar">
              {messages.map((m, idx) => (
                <div key={idx} className={`flex ${m.sender === 'me' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`p-4 rounded-2xl text-xs max-w-[80%] ${
                    m.sender === 'me' 
                      ? 'bg-neon-pink text-white rounded-tr-none' 
                      : 'glass border-white/10 text-white/80 rounded-tl-none'
                  }`}>
                    {m.text}
                  </div>
                </div>
              ))}
            </div>

            {/* Input Gate */}
            <div className="flex items-center space-x-2">
              <input
                type="text"
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                placeholder="Transmit secure vibe packet..."
                className="flex-1 glass px-4 py-3 bg-white/5 text-xs rounded-xl focus:outline-none focus:border-neon-pink"
              />
              <button onClick={handleSendMessage} className="p-3 bg-neon-pink text-white rounded-xl">
                <Send size={14} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* HOLOGRAM VIDEO CALLING OVERLAY */}
      <AnimatePresence>
        {showCalling && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="absolute inset-0 z-50 bg-black/95 flex flex-col justify-between p-8"
          >
            {/* Hologram Glitch Visual Line */}
            <div className="absolute inset-0 bg-gradient-to-b from-cyan-500/5 via-transparent to-cyan-500/5 animate-pulse pointer-events-none" />

            <div className="text-center space-y-2 mt-12">
              <div className="w-24 h-24 rounded-full mx-auto p-1 bg-gradient-to-tr from-cyan-400 to-neon-purple animate-pulse relative">
                <img src={activeChat?.avatar || 'https://i.pravatar.cc/150'} className="w-full h-full rounded-full object-cover" />
                <div className="absolute inset-0 border border-cyan-400 rounded-full animate-ping opacity-30" />
              </div>
              <h2 className="text-xl font-display uppercase tracking-widest text-cyan-400 mt-4">Transmitting Neural Stream</h2>
              <p className="text-[10px] text-white/40 uppercase tracking-widest">Holographic Secure Node Connection</p>
            </div>

            {/* Audio Sine Wave Animation */}
            <div className="flex justify-center items-center space-x-1.5 py-4">
              {[0.4, 0.8, 0.5, 0.9, 0.3, 0.7, 0.5].map((val, idx) => (
                <motion.div
                  key={idx}
                  animate={{ height: [20, 60 * val, 20] }}
                  transition={{ duration: 1.2, repeat: Infinity, delay: idx * 0.1 }}
                  className="w-1 bg-cyan-400 rounded-full"
                />
              ))}
            </div>

            {/* Decline Trigger */}
            <div className="flex flex-col items-center space-y-4 mb-4">
              <button
                onClick={() => setShowCalling(false)}
                className="w-16 h-16 bg-red-600 hover:bg-red-700 hover:scale-105 active:scale-95 text-white flex items-center justify-center rounded-full transition-all shadow-[0_0_20px_rgba(220,38,38,0.5)]"
              >
                <Phone size={24} className="rotate-135" />
              </button>
              <span className="text-[8px] uppercase tracking-widest text-white/30 font-bold">Disconnect Stream</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
