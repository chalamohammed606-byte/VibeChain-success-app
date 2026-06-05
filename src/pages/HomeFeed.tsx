import { useState, useMemo, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Heart, MessageCircle, Share2, Sparkles, TrendingUp, Clock, Award, BrainCircuit, PlusSquare, Link2, ChevronLeft, ChevronRight, Play } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { SortOption, VideoMetadata } from '../types';
import { useVideo, VideoChain } from '../context/VideoContext';

export default function HomeFeed() {
  const { videoChains, loading, setLinkingContext, incrementVibeLike } = useVideo();
  const navigate = useNavigate();

  const [sortOption, setSortOption] = useState<SortOption>(SortOption.TRENDING);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Simulated AI recommendation loading sync triggers
  useEffect(() => {
    if (sortOption === SortOption.PERSONALIZED) {
      setIsAiLoading(true);
      const timer = setTimeout(() => {
        setIsAiLoading(false);
      }, 1200);
      return () => clearTimeout(timer);
    }
  }, [sortOption]);

  // Sorting Chains of videos dynamically
  const sortedChains = useMemo(() => {
    const list = [...videoChains];
    switch (sortOption) {
      case SortOption.TRENDING:
        return list.sort((a, b) => {
          const aMax = Math.max(...a.videos.map(v => v.stats.trendingScore), 0);
          const bMax = Math.max(...b.videos.map(v => v.stats.trendingScore), 0);
          return bMax - aMax;
        });
      case SortOption.RECENT:
        return list.sort((a, b) => {
          const aLatest = Math.max(...a.videos.map(v => v.createdAt), 0);
          const bLatest = Math.max(...b.videos.map(v => v.createdAt), 0);
          return bLatest - aLatest;
        });
      case SortOption.LIKED:
        return list.sort((a, b) => {
          const aLikes = a.videos.reduce((acc, v) => acc + v.stats.likes, 0);
          const bLikes = b.videos.reduce((acc, v) => acc + v.stats.likes, 0);
          return bLikes - aLikes;
        });
      case SortOption.PERSONALIZED:
        // AI: prioratize cyberpunk nodes
        return list.sort((a, b) => {
          const aMatch = a.videos.some(v => v.tags.includes('cyberpunk')) ? 1 : 0;
          const bMatch = b.videos.some(v => v.tags.includes('cyberpunk')) ? 1 : 0;
          return bMatch - aMatch;
        });
      default:
        return list;
    }
  }, [videoChains, sortOption]);

  const handleScroll = () => {
    if (!containerRef.current) return;
    const scrollPos = containerRef.current.scrollTop;
    const height = containerRef.current.clientHeight;
    const index = Math.round(scrollPos / height);
    if (index !== activeIndex) {
      setActiveIndex(index);
    }
  };

  const sortTabs = [
    { id: SortOption.TRENDING, label: 'Trending', icon: TrendingUp },
    { id: SortOption.RECENT, label: 'Recent', icon: Clock },
    { id: SortOption.LIKED, label: 'Top Vibes', icon: Award },
    { id: SortOption.PERSONALIZED, label: 'AI For You', icon: BrainCircuit },
  ];

  if (loading) {
    return (
      <div className="h-full w-full flex items-center justify-center flex-col space-y-4 bg-black">
         <div className="relative">
            <motion.div 
              animate={{ rotate: 360 }}
              transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
              className="w-20 h-20 rounded-full border-2 border-dashed border-neon-pink"
            />
            <div className="absolute inset-0 flex items-center justify-center">
              <BrainCircuit className="text-neon-pink animate-pulse" size={32} />
            </div>
         </div>
         <p className="text-xs uppercase tracking-[0.3em] font-black text-neon-pink">Syncing VibeChain Feed...</p>
      </div>
    );
  }

  return (
    <div className="h-full w-full relative">
      {/* Top Header with Sorting */}
      <div className="absolute top-0 left-0 right-0 z-40 p-4 pt-8 bg-gradient-to-b from-black/80 to-transparent">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-display uppercase tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-neon-pink to-white">
            VibeChain
          </h1>
          <div className="flex space-x-2">
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => {
                setLinkingContext(null);
                navigate('/create');
              }}
              className="p-2 glass rounded-full text-neon-pink border border-neon-pink/20 hover:border-neon-pink/50 transition-all flex items-center space-x-1"
            >
              <Sparkles size={16} />
              <span className="text-[9px] font-black tracking-widest uppercase px-1">Studio</span>
            </motion.button>
          </div>
        </div>

        {/* Floating Sort Bar */}
        <div className="mt-4 flex space-x-2 overflow-x-auto pb-2 no-scrollbar">
          {sortTabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setSortOption(tab.id);
                if (containerRef.current) containerRef.current.scrollTop = 0;
                setActiveIndex(0);
              }}
              className={`flex items-center space-x-2 px-4 py-2 rounded-full glass border transition-all duration-300 whitespace-nowrap ${
                sortOption === tab.id 
                ? 'border-neon-pink bg-neon-pink/20 text-white' 
                : 'border-white/10 text-white/50'
              }`}
            >
              <tab.icon size={14} />
              <span className="text-xs font-medium uppercase tracking-tight">{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Main Video Feed */}
      <div 
        ref={containerRef}
        onScroll={handleScroll}
        className="h-full w-full overflow-y-scroll snap-y snap-mandatory relative scroll-smooth no-scrollbar"
      >
        {isAiLoading ? (
          <div className="h-full w-full flex items-center justify-center flex-col space-y-4">
             <div className="relative">
                <motion.div 
                  animate={{ rotate: 360 }}
                  transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                  className="w-20 h-20 rounded-full border-2 border-dashed border-neon-pink"
                />
                <div className="absolute inset-0 flex items-center justify-center">
                  <BrainCircuit className="text-neon-pink animate-pulse" size={32} />
                </div>
             </div>
             <p className="text-xs uppercase tracking-[0.3em] font-black text-neon-pink">Syncing Vibe ID...</p>
          </div>
        ) : (
          sortedChains.map((chain: VideoChain, index: number) => (
            <ChainSlot 
              key={`${chain.id}-${sortOption}`}
              chain={chain} 
              isActiveVertical={index === activeIndex}
              setLinkingContext={setLinkingContext}
              incrementVibeLike={incrementVibeLike}
            />
          ))
        )}

        {!isAiLoading && sortedChains.length === 0 && (
          <div className="h-full flex items-center justify-center text-white/20 font-mono text-center px-8">
            No vibes found in this dimension.<br/>Record the first chain response!
          </div>
        )}
      </div>

      {/* AI Recommendation Overlay */}
      {sortOption === SortOption.PERSONALIZED && !isAiLoading && (
        <div className="absolute inset-0 pointer-events-none z-10 overflow-hidden">
          <div className="absolute top-1/4 right-0 w-64 h-64 bg-neon-purple/10 blur-[100px] rounded-full" />
          <div className="absolute bottom-1/4 left-0 w-64 h-64 bg-neon-pink/10 blur-[100px] rounded-full" />
          
          <div className="absolute top-24 left-1/2 -translate-x-1/2 flex items-center space-x-2 glass px-4 py-1.5 rounded-full border-neon-pink/30 bg-black/40">
             <div className="w-1.5 h-1.5 rounded-full bg-neon-pink animate-ping" />
             <span className="text-[10px] uppercase font-bold tracking-widest text-white/80">AI Optimized Feed</span>
          </div>
        </div>
      )}
    </div>
  );
}

function ChainSlot({ 
  chain, 
  isActiveVertical, 
  setLinkingContext, 
  incrementVibeLike 
}: { 
  chain: VideoChain; 
  isActiveVertical: boolean; 
  setLinkingContext: any;
  incrementVibeLike: any;
  key?: string;
}) {
  const [activeHorizontal, setActiveHorizontal] = useState(0);

  // Reset slider path back to Part 1 if the user scrolls away vertically
  useEffect(() => {
    if (!isActiveVertical) {
      setActiveHorizontal(0);
    }
  }, [isActiveVertical]);

  const activeVideo = chain.videos[activeHorizontal] || chain.videos[0];
  if (!activeVideo) return null;

  const handleNext = () => {
    if (activeHorizontal < chain.videos.length - 1) {
      setActiveHorizontal(prev => prev + 1);
    }
  };

  const handlePrev = () => {
    if (activeHorizontal > 0) {
      setActiveHorizontal(prev => prev - 1);
    }
  };

  return (
    <div className="h-full w-full snap-start relative bg-black flex items-center justify-center">
      <VideoItemInner
        video={activeVideo}
        isActive={isActiveVertical}
        chainInfo={chain.videos.length > 1 ? {
          name: chain.name,
          partsCount: chain.videos.length,
          currentPart: activeHorizontal + 1
        } : undefined}
        onPrev={activeHorizontal > 0 ? handlePrev : undefined}
        onNext={activeHorizontal < chain.videos.length - 1 ? handleNext : undefined}
        onLink={() => setLinkingContext(activeVideo)}
        incrementVibeLike={incrementVibeLike}
      />
    </div>
  );
}

function VideoItemInner({ 
  video, 
  isActive, 
  chainInfo, 
  onPrev, 
  onNext, 
  onLink,
  incrementVibeLike 
}: { 
  video: VideoMetadata; 
  isActive: boolean; 
  chainInfo?: { name: string; partsCount: number; currentPart: number };
  onPrev?: () => void;
  onNext?: () => void;
  onLink: () => void;
  incrementVibeLike: any;
}) {
  const [liked, setLiked] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const navigate = useNavigate();

  // Manage video transport on play states
  useEffect(() => {
    if (videoRef.current) {
      if (isActive) {
        videoRef.current.play().catch(() => {});
      } else {
        videoRef.current.pause();
        videoRef.current.currentTime = 0;
      }
    }
  }, [isActive, video.url]); // Re-execute on url flipping in horizontal slide!

  const handleLikeClick = () => {
    setLiked(true);
    incrementVibeLike(video.id, video.chainId);
  };

  const handleLinkClick = () => {
    onLink();
    navigate('/create');
  };

  return (
    <div className="h-full w-full relative bg-black flex items-center justify-center group overflow-hidden">
      {/* Video Stream Canvas */}
      <video
        ref={videoRef}
        src={video.url}
        poster={video.thumbnail}
        loop
        playsInline
        muted
        className="h-full w-full object-cover"
      />

      {/* Manual Arrow Buttons for quick intuitive desktop scroll triggers */}
      {onPrev && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onPrev();
          }}
          className="absolute left-3 top-1/2 -translate-y-1/2 z-30 p-2.5 rounded-full glass border border-white/10 hover:border-neon-pink text-white hover:text-neon-pink hover:scale-110 active:scale-95 transition-all shadow-lg"
          title="Previous Chain Link"
        >
          <ChevronLeft size={20} />
        </button>
      )}

      {onNext && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onNext();
          }}
          className="absolute right-3 top-1/2 -translate-y-1/2 z-30 p-2.5 rounded-full glass border border-white/10 hover:border-neon-pink text-white hover:text-neon-pink hover:scale-110 active:scale-95 transition-all shadow-lg"
          title="Next Chain Link"
        >
          <ChevronRight size={20} />
        </button>
      )}

      {/* Visual hud overlays */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/75 pt-20 pointer-events-none">
        
        {/* Left Interactive Vibe Energy Gauge */}
        <div className="absolute left-2 top-1/2 -translate-y-1/2 flex flex-col items-center space-y-2 pointer-events-none">
           <div className="h-40 w-1 glass rounded-full overflow-hidden relative">
              <motion.div 
                animate={{ height: [`${video.stats.trendingScore}%`, `${Math.min(100, video.stats.trendingScore + 10)}%`, `${video.stats.trendingScore}%`] }}
                transition={{ duration: 3, repeat: Infinity }}
                className="absolute bottom-0 w-full bg-gradient-to-t from-neon-pink to-neon-purple"
              />
           </div>
           <span className="text-[10px] origin-left rotate-90 whitespace-nowrap text-white/30 uppercase tracking-[0.2em] font-medium mt-8">Vibe Energy</span>
        </div>

        {/* Right Active Navigation Bar */}
        <div className="absolute right-4 bottom-24 flex flex-col items-center space-y-5 pointer-events-auto z-20">
          <div className="flex flex-col items-center">
             <div className="relative mb-2">
                <img 
                  src={video.author.avatar} 
                  alt={video.author.username}
                  className="w-12 h-12 rounded-full border-2 border-neon-purple object-cover"
                />
                <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 bg-neon-pink rounded-full p-0.5">
                  <PlusSquare size={12} className="text-white" />
                </div>
             </div>
          </div>

          <button 
            onClick={handleLikeClick}
            className="flex flex-col items-center group"
          >
            <div className={`p-3 rounded-full glass transition-all ${liked ? 'text-neon-pink scale-110 shadow-[0_0_15px_rgba(255,0,255,0.4)]' : 'group-hover:text-neon-pink'}`}>
              <Heart fill={liked ? 'currentColor' : 'none'} size={24} />
            </div>
            <span className="text-xs mt-1 font-medium">{video.stats.likes >= 1000 ? `${(video.stats.likes / 1000).toFixed(1)}k` : video.stats.likes}</span>
          </button>

          {/* Core Chain Link Response Action Trigger */}
          <button 
            onClick={handleLinkClick}
            className="flex flex-col items-center group"
            title="Respond and link your own stream to this timeline"
          >
            <div className="p-3 rounded-full bg-neon-pink/15 text-neon-pink border border-neon-pink/30 group-hover:bg-neon-pink group-hover:text-white group-hover:scale-110 transition-all shadow-[0_0_15px_rgba(255,0,255,0.25)] animate-pulse">
              <Link2 size={24} />
            </div>
            <span className="text-[10px] mt-1.5 font-bold uppercase tracking-tight text-neon-pink">Link</span>
          </button>

          <button className="flex flex-col items-center group">
            <div className="p-3 rounded-full glass group-hover:text-neon-purple transition-all">
              <MessageCircle size={24} />
            </div>
            <span className="text-xs mt-1 font-medium">{video.stats.comments}</span>
          </button>

          <button className="flex flex-col items-center group">
            <div className="p-3 rounded-full glass group-hover:text-blue-400 transition-all">
              <Share2 size={24} />
            </div>
            <span className="text-xs mt-1 font-medium">Share</span>
          </button>

          <motion.div 
            animate={{ rotate: 360 }}
            transition={{ duration: 5, repeat: Infinity, ease: "linear" }}
            className="p-0.5 rounded-full border border-dashed border-neon-pink/40"
          >
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-neon-pink to-neon-purple p-0.5">
               <img src={video.thumbnail} className="w-full h-full rounded-full object-cover" />
            </div>
          </motion.div>
        </div>

        {/* Bottom Metadata & Integrated Thread Navigator slider */}
        <div className="absolute bottom-20 left-4 right-16 pointer-events-auto z-10">
          
          <div className="flex items-center space-x-2 mb-2">
            <span className="font-bold text-lg text-white">@{video.author.username}</span>
            <span className="text-[10px] px-2 py-0.5 bg-white/10 rounded-full flex items-center space-x-1">
               <TrendingUp size={10} className="text-neon-pink" strokeWidth={2} />
               <span className="text-white/60">Trending</span>
            </span>
          </div>

          <h3 className="text-md font-display font-medium tracking-tight text-white mb-1.5 leading-snug">{video.title}</h3>
          
          <p className="text-sm text-white/80 line-clamp-2 mb-3 font-light">
            {video.description}
          </p>

          <div className="flex flex-wrap gap-2 mb-4">
            {video.tags.map(tag => (
              <span key={tag} className="text-[10px] text-neon-pink font-mono font-medium">#{tag}</span>
            ))}
          </div>

          {/* Beautiful horizontal chain indicator drawer */}
          <motion.div 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="glass p-4 rounded-2xl border-l-4 border-neon-pink bg-black/50 overflow-hidden relative shadow-[0_0_20px_rgba(255,0,255,0.05)]"
          >
             <div className="flex items-center justify-between mb-3">
                <div className="flex items-center space-x-2">
                  <div className="w-6 h-6 rounded-lg bg-neon-pink/20 flex items-center justify-center">
                    <Link2 size={12} className="text-neon-pink" />
                  </div>
                  <span className="text-[10px] uppercase font-black tracking-widest text-neon-pink">
                    {chainInfo ? `CHAIN • ${chainInfo.name}` : `SOLO STREAM`}
                  </span>
                </div>
                
                <button 
                  onClick={handleLinkClick}
                  className="text-[9px] uppercase tracking-widest font-black bg-white hover:bg-neon-pink hover:text-white text-black px-3 py-1.5 rounded transition-all active:scale-95 shadow-md flex items-center space-x-1"
                >
                  <PlusSquare size={10} />
                  <span>Link Response</span>
                </button>
             </div>
             
             {/* Progress bars matching parts */}
             <div className="flex items-center space-x-1.5 mb-2">
                {chainInfo ? (
                  Array.from({ length: chainInfo.partsCount }).map((_, idx) => (
                    <div 
                      key={idx} 
                      className={`h-0.5 flex-1 rounded-full ${idx + 1 <= chainInfo.currentPart ? 'bg-neon-pink shadow-[0_0_8px_rgba(255,0,255,0.8)]' : 'bg-white/10'}`} 
                    />
                  ))
                ) : (
                  <div className="h-0.5 flex-1 rounded-full bg-neon-pink shadow-[0_0_8px_rgba(255,0,255,0.8)]" />
                )}
             </div>
             
             <div className="flex justify-between text-[8px] uppercase tracking-tighter text-white/40 font-mono">
                {chainInfo ? (
                  <>
                    <span>Part {chainInfo.currentPart.toString().padStart(2, '0')}: {video.title}</span>
                    <span>{chainInfo.partsCount} Connected Steps</span>
                  </>
                ) : (
                  <>
                    <span>Standalone Concept</span>
                    <span>Start a new chain!</span>
                  </>
                )}
             </div>
          </motion.div>
        </div>

      </div>
    </div>
  );
}
