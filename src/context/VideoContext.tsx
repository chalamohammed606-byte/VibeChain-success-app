import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { collection, doc, getDocs, setDoc, updateDoc, increment } from 'firebase/firestore';
import { db, auth, handleFirestoreError, OperationType } from '../lib/firebase';
import { VideoMetadata } from '../types';
import { MOCK_VIDEOS } from '../lib/mockData';
import { useAuth } from './AuthContext';

// Define the shape of a Video Chain
export interface VideoChain {
  id: string;
  name: string;
  videos: VideoMetadata[];
}

interface VideoContextType {
  videoChains: VideoChain[];
  loading: boolean;
  linkingContext: VideoMetadata | null;
  setLinkingContext: (video: VideoMetadata | null) => void;
  createResponseVideo: (
    title: string,
    description: string,
    videoUrl: string,
    filterName: string
  ) => Promise<void>;
  incrementVibeLike: (videoId: string, chainId: string | undefined) => Promise<void>;
}

const VideoContext = createContext<VideoContextType | undefined>(undefined);

// Mapping converters between UI model and Firestore entities
export function mapFirestoreToVideo(docId: string, data: any): VideoMetadata {
  return {
    id: docId,
    url: data.url || '',
    thumbnail: data.thumbnail || 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?auto=format&fit=crop&q=80&w=400',
    title: data.title || '',
    description: data.description || '',
    author: {
      id: data.authorId || 'anonymous',
      username: data.authorName || 'quantum_ghost',
      avatar: data.authorAvatar || 'https://i.pravatar.cc/150?u=quantum_ghost',
    },
    stats: {
      likes: data.likesCount || 0,
      comments: data.commentsCount || 0,
      shares: data.sharesCount || 0,
      views: data.viewsCount || 0,
      trendingScore: data.trendingScore || 50,
    },
    chainId: data.chainId || undefined,
    createdAt: data.createdAt || Date.now(),
    tags: data.tags || [],
  };
}

export function mapVideoToFirestore(video: VideoMetadata): any {
  return {
    id: video.id,
    url: video.url,
    thumbnail: video.thumbnail,
    title: video.title,
    description: video.description,
    authorId: video.author.id,
    authorName: video.author.username,
    authorAvatar: video.author.avatar,
    likesCount: video.stats.likes,
    commentsCount: video.stats.comments,
    sharesCount: video.stats.shares,
    viewsCount: video.stats.views,
    trendingScore: video.stats.trendingScore,
    chainId: video.chainId || '',
    createdAt: video.createdAt,
    tags: video.tags,
  };
}

// Initial default multi-part chains for perfect immediate rendering
const SEED_VIDEOS: VideoMetadata[] = [
  // --- CHAIN 1 ---
  {
    id: 'seed-c1-p1',
    url: 'https://assets.mixkit.co/videos/preview/mixkit-girl-in-neon-light-fashion-photography-34545-large.mp4',
    thumbnail: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?auto=format&fit=crop&q=80&w=400',
    title: 'Cyberpunk Origins (Part 1)',
    description: 'Neon lattices traversing down Neo-Tokyo grid coordinates. Link your visual inputs here to build the loop! #cyberpunk #neon #flow',
    author: {
      id: 'author1',
      username: 'cyber_vibe',
      avatar: 'https://i.pravatar.cc/150?u=cyber_vibe',
    },
    stats: { likes: 12500, comments: 420, shares: 1100, views: 50000, trendingScore: 98 },
    chainId: 'chain1',
    createdAt: Date.now() - 3600000 * 5,
    tags: ['cyberpunk', 'neon', 'flow'],
  },
  {
    id: 'seed-c1-p2',
    url: 'https://assets.mixkit.co/videos/preview/mixkit-portrait-of-a-woman-in-a-futuristic-blue-light-34538-large.mp4',
    thumbnail: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400',
    title: 'Cyberpunk Origins (Part 2) - Sync Response',
    description: 'Linking up to @cyber_vibe! Added heavy cyan filter overlays via raw sound input waveforms. #cyberpunk #collab #sound',
    author: {
      id: 'author2',
      username: 'neon_pioneer',
      avatar: 'https://i.pravatar.cc/150?u=neon_pioneer',
    },
    stats: { likes: 8200, comments: 110, shares: 90, views: 18000, trendingScore: 84 },
    chainId: 'chain1',
    createdAt: Date.now() - 3600000 * 4,
    tags: ['cyberpunk', 'collab', 'sound'],
  },
  {
    id: 'seed-c1-p3',
    url: 'https://assets.mixkit.co/videos/preview/mixkit-futuristic-abstract-shapes-34988-large.mp4',
    thumbnail: 'https://images.unsplash.com/photo-1614850523296-d8c1af93d400?auto=format&fit=crop&q=80&w=400',
    title: 'Cyberpunk Origins (Part 3) - Closing Core',
    description: 'Chaining complete with visual generative wave structures. What an epic vertical storyline timeline! #cyberpunk #generative #loops',
    author: {
      id: 'author3',
      username: 'ai_artisan',
      avatar: 'https://i.pravatar.cc/150?u=ai_artisan',
    },
    stats: { likes: 4100, comments: 34, shares: 20, views: 9000, trendingScore: 71 },
    chainId: 'chain1',
    createdAt: Date.now() - 3600000 * 3,
    tags: ['cyberpunk', 'generative', 'loops'],
  },

  // --- CHAIN 2 ---
  {
    id: 'seed-c2-p1',
    url: 'https://assets.mixkit.co/videos/preview/mixkit-futuristic-abstract-shapes-34988-large.mp4',
    thumbnail: 'https://images.unsplash.com/photo-1614850523296-d8c1af93d400?auto=format&fit=crop&q=80&w=400',
    title: 'Neuro Synthetics (Part 1)',
    description: 'Can we construct a recursive soundwave animation inside a neural medium? Response threads requested. #neuro #synthetic #science',
    author: {
      id: 'author3',
      username: 'ai_artisan',
      avatar: 'https://i.pravatar.cc/150?u=ai_artisan',
    },
    stats: { likes: 9800, comments: 320, shares: 420, views: 32000, trendingScore: 89 },
    chainId: 'chain2',
    createdAt: Date.now() - 3600000 * 2,
    tags: ['neuro', 'synthetic', 'science'],
  },
  {
    id: 'seed-c2-p2',
    url: 'https://assets.mixkit.co/videos/preview/mixkit-girl-in-neon-light-fashion-photography-34545-large.mp4',
    thumbnail: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?auto=format&fit=crop&q=80&w=400',
    title: 'Neuro Synthetics (Part 2) - Energy Cont.',
    description: 'Resonating into a new digital epoch! Answering with warm chromatic aberration overlays. #neuro #resonance #chroma',
    author: {
      id: 'author4',
      username: 'serene_digital',
      avatar: 'https://i.pravatar.cc/150?u=serene_digital',
    },
    stats: { likes: 6200, comments: 85, shares: 40, views: 15400, trendingScore: 80 },
    chainId: 'chain2',
    createdAt: Date.now() - 3600000 * 1,
    tags: ['neuro', 'resonance', 'chroma'],
  },

  // --- SINGLE VIBES ---
  {
    id: 'seed-single-1',
    url: 'https://assets.mixkit.co/videos/preview/mixkit-portrait-of-a-woman-in-a-futuristic-blue-light-34538-large.mp4',
    thumbnail: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400',
    title: 'Blue Horizon Solo',
    description: 'Serene, clean spatial alignment. No chain connected yet - click the "Link Chain" to boot up a new timeline responses! #aesthetic #minimalist',
    author: {
      id: 'author4',
      username: 'serene_digital',
      avatar: 'https://i.pravatar.cc/150?u=serene_digital',
    },
    stats: { likes: 15100, comments: 550, shares: 1200, views: 72000, trendingScore: 92 },
    createdAt: Date.now() - 100000,
    tags: ['aesthetic', 'minimalist'],
  }
];

export function VideoProvider({ children }: { children: ReactNode }) {
  const { profile } = useAuth();
  const [videoChains, setVideoChains] = useState<VideoChain[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Stores currently recording parent video context for responders
  const [linkingContext, setLinkingContext] = useState<VideoMetadata | null>(null);

  // Initialize and pull latest videos from Firestore database
  useEffect(() => {
    async function loadVideos() {
      try {
        setLoading(true);
        const ref = collection(db, 'videos');
        const snapshot = await getDocs(ref);
        
        let fetchedVideos: VideoMetadata[] = [];
        if (!snapshot.empty) {
          snapshot.forEach((doc) => {
            fetchedVideos.push(mapFirestoreToVideo(doc.id, doc.data()));
          });
        }

        // Merge with seed videos to ensure we always have beautiful structured chain content
        const allVideos = [...fetchedVideos];
        // Ensure seeds are merged nicely if not already in the list
        SEED_VIDEOS.forEach((seed) => {
          if (!allVideos.some(v => v.id === seed.id)) {
            allVideos.push(seed);
          }
        });

        // Group videos by chain ID
        const chainsMap = new Map<string, VideoMetadata[]>();
        const soloVideos: VideoMetadata[] = [];

        // Distribute videos
        allVideos.forEach((vid) => {
          if (vid.chainId) {
            const currentList = chainsMap.get(vid.chainId) || [];
            // filter out duplicates just-in-case
            if (!currentList.some(v => v.id === vid.id)) {
              currentList.push(vid);
            }
            chainsMap.set(vid.chainId, currentList);
          } else {
            soloVideos.push(vid);
          }
        });

        const activeChainsList: VideoChain[] = [];

        // Build chains for grouped entries
        chainsMap.forEach((videos, chainId) => {
          // Sort chain parts by chronological upload order so they play in part sequence chronologically
          const sortedVideos = [...videos].sort((a, b) => a.createdAt - b.createdAt);
          
          // Determine friendly chain names based on first/prominent items
          let chainName = 'Cooperative Chain';
          if (chainId === 'chain1') chainName = 'Cyberpunk Origins';
          else if (chainId === 'chain2') chainName = 'Neuro Synthetics';
          else if (sortedVideos.length > 0) {
            chainName = sortedVideos[0].title.split(' (')[0] + ' Chain';
          }

          activeChainsList.push({
            id: chainId,
            name: chainName,
            videos: sortedVideos
          });
        });

        // Add Solo entries as single-video chains for a uniform, slick infinite layout
        soloVideos.forEach((solo) => {
          activeChainsList.push({
            id: `solo-${solo.id}`,
            name: solo.title,
            videos: [solo]
          });
        });

        // Sort the entire Feed of chains based on trending score of the first item in each chain
        const finalSortedFeed = activeChainsList.sort((a, b) => {
          const aMax = Math.max(...a.videos.map(v => v.stats.trendingScore));
          const bMax = Math.max(...b.videos.map(v => v.stats.trendingScore));
          return bMax - aMax;
        });

        setVideoChains(finalSortedFeed);
      } catch (err) {
        console.warn('Firestore load failed. Setting local luxury fallback chains...', err);
        try {
          handleFirestoreError(err, OperationType.LIST, 'videos');
        } catch (jsonErr) {
          // Logged correctly
        }
        // Fallback layout using default seeds
        const chainsList: VideoChain[] = [
          {
            id: 'chain1',
            name: 'Cyberpunk Origins',
            videos: SEED_VIDEOS.filter(v => v.chainId === 'chain1')
          },
          {
            id: 'chain2',
            name: 'Neuro Synthetics',
            videos: SEED_VIDEOS.filter(v => v.chainId === 'chain2')
          },
          {
            id: 'solo-blue',
            name: 'Blue Horizon Solo',
            videos: [SEED_VIDEOS[5]]
          }
        ];
        setVideoChains(chainsList);
      } finally {
        setLoading(false);
      }
    }

    loadVideos();
  }, []);

  // Saves a responses video either connected as a chain link or launching a new independent channel
  const createResponseVideo = async (
    title: string,
    description: string,
    videoUrl: string,
    filterName: string
  ) => {
    // Collect responder credentials
    const authorCredentials = profile ? {
      id: profile.id,
      username: profile.username,
      avatar: profile.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${profile.id}`
    } : {
      id: 'mock-user-123',
      username: 'cyber_pioneer',
      avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=cyber_pioneer'
    };

    // Determine target chain ID
    let finalChainId = '';
    
    if (linkingContext) {
      // If parent has a chainId, expand it. Otherwise create a new mutual chainId
      finalChainId = linkingContext.chainId || `chain-${linkingContext.id}-${Date.now().toString().substring(5)}`;
    }

    const newVideoId = `v-${Date.now()}`;
    const newVideo: VideoMetadata = {
      id: newVideoId,
      url: videoUrl,
      thumbnail: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?auto=format&fit=crop&q=80&w=400',
      title: title,
      description: description,
      author: authorCredentials,
      stats: {
        likes: 1,
        comments: 0,
        shares: 0,
        views: 2,
        trendingScore: 50
      },
      chainId: finalChainId ? finalChainId : undefined,
      createdAt: Date.now(),
      tags: ['vibechain', filterName.toLowerCase()]
    };

    // 1. Optimistic Local Sync: Update active UI feed instantly
    setVideoChains(prevChains => {
      let updatedChains = [...prevChains];
      
      if (finalChainId) {
        // Find existing chain
        const existingChainIdx = updatedChains.findIndex(c => c.id === finalChainId);
        if (existingChainIdx !== -1) {
          // Add video onto the horizontal thread of linked response clips
          const updatedVideos = [...updatedChains[existingChainIdx].videos, newVideo];
          updatedChains[existingChainIdx] = {
            ...updatedChains[existingChainIdx],
            videos: updatedVideos
          };
        } else {
          // Create new mutual chain matching the parent and the response
          const parentVideoCopy = linkingContext ? { ...linkingContext, chainId: finalChainId } : null;
          const chainName = linkingContext ? `${linkingContext.title.split(' (')[0]} Expanded` : 'VibeChain Response';
          
          // Filter out the old solo entry of the parent if it exists as solo
          if (linkingContext) {
            updatedChains = updatedChains.filter(c => c.id !== `solo-${linkingContext.id}`);
          }

          const combinedVideos = parentVideoCopy ? [parentVideoCopy, newVideo] : [newVideo];
          updatedChains.unshift({
            id: finalChainId,
            name: chainName,
            videos: combinedVideos
          });
        }
      } else {
        // Create as a fresh new single-item video chain at the top of the feed
        updatedChains.unshift({
          id: `solo-${newVideo.id}`,
          name: newVideo.title,
          videos: [newVideo]
        });
      }

      return updatedChains;
    });

    // 2. Persistent Sync to Firestore DB (Silent fallback on offline/denied permissions)
    try {
      // If we made a new mutual chain, update the parent's chain ID in Firestore
      if (linkingContext && !linkingContext.chainId && finalChainId) {
        const parentDocRef = doc(db, 'videos', linkingContext.id);
        await updateDoc(parentDocRef, { chainId: finalChainId }).catch(() => {});
      }

      // Write newly minted video
      const newVideoRef = doc(db, 'videos', newVideoId);
      const firestoreData = mapVideoToFirestore(newVideo);
      await setDoc(newVideoRef, firestoreData);
    } catch (e) {
      console.warn('Firestore write suspended. Video verified locally on standard in-memory stack.', e);
      try {
        handleFirestoreError(e, OperationType.WRITE, `videos/${newVideoId}`);
      } catch (jsonErr) {
        // Logged correctly
      }
    }

    // Reset Context
    setLinkingContext(null);
  };

  // Helper handles incrementing likes reactively inside chains
  const incrementVibeLike = async (videoId: string, chainId: string | undefined) => {
    // 1. Reactively update local state
    setVideoChains(prevChains => {
      return prevChains.map(chain => {
        const hasVid = chain.videos.some(v => v.id === videoId);
        if (!hasVid) return chain;
        
        return {
          ...chain,
          videos: chain.videos.map(v => {
            if (v.id !== videoId) return v;
            return {
              ...v,
              stats: {
                ...v.stats,
                likes: v.stats.likes + 1,
                trendingScore: Math.min(100, v.stats.trendingScore + 2)
              }
            };
          })
        };
      });
    });

    // 2. Persist to Firestore silently
    try {
      const docRef = doc(db, 'videos', videoId);
      await updateDoc(docRef, { likesCount: increment(1), trendingScore: increment(2) });
    } catch (e) {
      // Fine to ignore failure during local fallback demo mode
      try {
        handleFirestoreError(e, OperationType.WRITE, `videos/${videoId}`);
      } catch (jsonErr) {
        // Logged correctly
      }
    }
  };

  return (
    <VideoContext.Provider value={{ 
      videoChains, 
      loading, 
      linkingContext, 
      setLinkingContext, 
      createResponseVideo,
      incrementVibeLike
    }}>
      {children}
    </VideoContext.Provider>
  );
}

export function useVideo() {
  const context = useContext(VideoContext);
  if (!context) {
    throw new Error('useVideo must be used inside a VideoProvider');
  }
  return context;
}
