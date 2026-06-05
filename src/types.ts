export enum SortOption {
  TRENDING = 'trending',
  RECENT = 'recent',
  LIKED = 'liked',
  PERSONALIZED = 'personalized'
}

export interface VideoMetadata {
  id: string;
  url: string;
  thumbnail: string;
  title: string;
  description: string;
  author: {
    id: string;
    username: string;
    avatar: string;
  };
  stats: {
    likes: number;
    comments: number;
    shares: number;
    views: number;
    trendingScore: number;
  };
  chainId?: string;
  createdAt: number;
  tags: string[];
}

export interface ChainMetadata {
  id: string;
  name: string;
  videoCount: number;
  creators: number;
  description: string;
}

export interface UserProfile {
  id: string;
  username: string;
  bio: string;
  avatar: string;
  stats: {
    followers: number;
    following: number;
    vibes: number; // Likes/Points
  };
}
