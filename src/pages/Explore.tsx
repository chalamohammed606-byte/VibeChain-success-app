import { useState } from 'react';
import { motion } from 'motion/react';
import { Search, Flame, Cpu, Compass, Play, Sparkles, Network } from 'lucide-react';
import { MOCK_VIDEOS } from '../lib/mockData';

const TRENDING_CHAINS = [
  { id: 'c1', name: 'Cyberpunk Origins', count: '143k vibes', parts: 5, bg: 'from-[#ff00ff]/20 to-black' },
  { id: 'c2', name: 'Neuro Synthetics', count: '98k vibes', parts: 3, bg: 'from-[#6a00ff]/20 to-black' },
  { id: 'c3', name: 'Biometric Drift', count: '74k vibes', parts: 7, bg: 'from-[#00ffff]/10 to-black' },
];

export default function Explore() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');

  const categories = ['All', 'NeuralLoops', 'Cyberpunk', 'HologramPop', 'QuantumArts'];

  const filteredVideos = MOCK_VIDEOS.filter(video => 
    video.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    video.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="h-full w-full overflow-y-auto pb-24 p-6 text-white no-scrollbar">
      {/* Search Header */}
      <div className="sticky top-0 bg-black/90 p-2 -mx-6 mb-6 z-20 backdrop-blur-md border-b border-white/5">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" size={18} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search vibes, neurons, chains..."
            className="w-full glass pl-12 pr-4 py-3 rounded-2xl bg-white/5 text-xs text-white placeholder-white/30 border-white/5 focus:outline-none focus:border-neon-pink transition-all"
          />
        </div>

        {/* Categories Pills */}
        <div className="flex space-x-2 overflow-x-auto py-3 px-2 no-scrollbar">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider transition-all duration-300 whitespace-nowrap border ${
                activeCategory === cat
                  ? 'border-neon-purple bg-neon-purple/20 text-white'
                  : 'border-white/5 bg-white/5 text-white/40 hover:text-white/60'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Hero Interactive Neural Graph Card */}
      <div className="rounded-3xl glass border-neon-pink/20 p-5 relative overflow-hidden mb-8 bg-gradient-to-br from-neon-pink/10 to-transparent">
        <div className="absolute top-0 right-0 p-4 opacity-10">
          <Network size={120} className="text-neon-pink" />
        </div>
        <div className="flex items-center space-x-2 text-neon-pink mb-2">
          <Sparkles size={14} className="animate-pulse" />
          <span className="text-[10px] uppercase font-black tracking-widest">Active Consensus</span>
        </div>
        <h2 className="text-xl font-display uppercase tracking-widest mb-1">Neural Wave Consensus</h2>
        <p className="text-[10px] text-white/50 max-w-xs mb-4 leading-relaxed">
          The VibeChain collective is currently rendering a collaborative sci-fi epic. Link into the network now.
        </p>
        <button className="px-5 py-2.5 bg-neon-pink hover:opacity-90 transition-all rounded-xl text-[10px] uppercase font-bold tracking-widest flex items-center space-x-2 neon-glow shadow-md">
          <Network size={12} />
          <span>Contribute Video Stem</span>
        </button>
      </div>

      {/* Trending Chains Slider */}
      <div className="space-y-4 mb-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Flame className="text-orange-500" size={16} />
            <span className="text-xs font-black uppercase tracking-widest">Trending Chains</span>
          </div>
          <span className="text-[10px] text-white/30 uppercase tracking-widest">See Network</span>
        </div>

        <div className="flex space-x-4 overflow-x-auto pb-2 no-scrollbar">
          {TRENDING_CHAINS.map((chain) => (
            <div
              key={chain.id}
              className={`flex-shrink-0 w-44 rounded-2xl p-4 glass bg-gradient-to-br ${chain.bg} border-white/5 flex flex-col justify-between h-36`}
            >
              <div>
                <span className="text-[8px] uppercase tracking-widest text-[#00ffff] font-black">{chain.parts} Part Chain</span>
                <h3 className="font-bold text-xs mt-1 text-white line-clamp-2">{chain.name}</h3>
              </div>
              <div className="flex justify-between items-center mt-4">
                <span className="text-[9px] text-white/50 font-mono">{chain.count}</span>
                <div className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center">
                  <Play size={10} className="fill-current text-white ml-0.5" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Grid Bento / Search Results */}
      <div className="space-y-4">
        <div className="flex items-center space-x-2">
          <Cpu className="text-neon-purple animate-pulse" size={16} />
          <span className="text-xs font-black uppercase tracking-widest">Atmospheric Loops</span>
        </div>

        <div className="grid grid-cols-2 gap-4">
          {filteredVideos.map((video) => (
            <div
              key={video.id}
              className="group relative rounded-2xl overflow-hidden glass border-white/5 aspect-[3/4]"
            >
              <img
                src={video.thumbnail}
                alt={video.title}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex flex-col justify-end p-3">
                <span className="text-[8px] uppercase tracking-widest text-neon-pink font-black">@{video.author.username}</span>
                <h4 className="text-xs font-bold text-white truncate mt-0.5">{video.title}</h4>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-[8px] text-white/40 font-mono">{video.stats.views} Views</span>
                  <div className="w-5 h-5 rounded-full bg-neon-pink/20 border border-neon-pink/30 flex items-center justify-center">
                    <Play size={8} className="text-neon-pink ml-0.5 fill-current" />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
