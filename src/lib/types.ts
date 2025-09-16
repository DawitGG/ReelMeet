import type { Timestamp } from 'firebase/firestore';

export type Movie = {
  id: string;
  title: string;
  release_year: number;
  rating: number;
  description: string;
  posterUrl: string;
  streaming_platforms: { name: string }[];
  rent_buy_platforms: { name: string }[];
  genres: string[];
};

export type User = {
  id: string;
  name: string;
};

export type Room = {
  id: string;
  pin: string;
  hostId: string;
  users: User[];
  status: 'waiting' | 'swiping' | 'results';
  movieIds: string[];
  createdAt: Timestamp;
};

export type SwipeData = {
  userId: string;
  movieId: string;
  direction: 'left' | 'right';
  isAIMatch?: boolean;
  reason?: string;
  timestamp: Timestamp;
};
