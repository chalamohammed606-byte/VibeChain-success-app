import { VideoMetadata, SortOption } from '../types';

export const MOCK_VIDEOS: VideoMetadata[] = [
  {
    id: '1',
    url: 'https://assets.mixkit.co/videos/preview/mixkit-girl-in-neon-light-fashion-photography-34545-large.mp4',
    thumbnail: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?auto=format&fit=crop&q=80&w=400',
    title: 'Neon Nights',
    description: 'Exploring the cyberpunk aesthetic of Tokyo. #cyberpunk #neon #tokyo',
    author: {
      id: 'author1',
      username: 'cyber_vibe',
      avatar: 'https://i.pravatar.cc/150?u=cyber_vibe',
    },
    stats: {
      likes: 12500,
      comments: 420,
      shares: 1100,
      views: 50000,
      trendingScore: 95,
    },
    chainId: 'chain1',
    createdAt: Date.now() - 3600000,
    tags: ['cyberpunk', 'neon', 'tokyo'],
  },
  {
    id: '2',
    url: 'https://assets.mixkit.co/videos/preview/mixkit-futuristic-abstract-shapes-34988-large.mp4',
    thumbnail: 'https://images.unsplash.com/photo-1614850523296-d8c1af93d400?auto=format&fit=crop&q=80&w=400',
    title: 'Digital Flow',
    description: 'AI generated visual symphony. The future is here.',
    author: {
      id: 'author2',
      username: 'ai_artisan',
      avatar: 'https://i.pravatar.cc/150?u=ai_artisan',
    },
    stats: {
      likes: 8900,
      comments: 150,
      shares: 300,
      views: 20000,
      trendingScore: 82,
    },
    chainId: 'chain2',
    createdAt: Date.now() - 7200000,
    tags: ['ai', 'art', 'flow'],
  },
  {
    id: '3',
    url: 'https://assets.mixkit.co/videos/preview/mixkit-portrait-of-a-woman-in-a-futuristic-blue-light-34538-large.mp4',
    thumbnail: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400',
    title: 'Blue Horizon',
    description: 'The serenity of the digital void. #minimal #aesthetic',
    author: {
      id: 'author3',
      username: 'serene_digital',
      avatar: 'https://i.pravatar.cc/150?u=serene_digital',
    },
    stats: {
      likes: 15000,
      comments: 600,
      shares: 2500,
      views: 100000,
      trendingScore: 98,
    },
    createdAt: Date.now() - 1800000,
    tags: ['minimal', 'aesthetic'],
  }
];

export const getSortedVideos = (videos: VideoMetadata[], option: SortOption) => {
  const sorted = [...videos];
  switch (option) {
    case SortOption.TRENDING:
      return sorted.sort((a, b) => b.stats.trendingScore - a.stats.trendingScore);
    case SortOption.RECENT:
      return sorted.sort((a, b) => b.createdAt - a.createdAt);
    case SortOption.LIKED:
      return sorted.sort((a, b) => b.stats.likes - a.stats.likes);
    case SortOption.PERSONALIZED:
      // Placeholder for AI recommendations
      return sorted.sort(() => Math.random() - 0.5);
    default:
      return sorted;
  }
};
