"use client";

import Image from 'next/image';
import { motion, PanInfo } from 'framer-motion';
import type { Movie } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import { Star, Tv } from 'lucide-react';
import MovieDetailsSheet from './MovieDetailsSheet';

type MovieCardProps = {
  movie: Movie;
  isActive: boolean;
  dragHandlers: {
    onDragEnd: (event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => void;
  };
  lastSwipe: 'left' | 'right' | null;
};

const cardVariants = {
  hidden: (direction: 'left' | 'right') => ({
    x: direction === 'right' ? '150%' : '-150%',
    opacity: 0,
    rotate: direction === 'right' ? 30 : -30,
    transition: { duration: 0.3 },
  }),
  visible: {
    x: 0,
    opacity: 1,
    rotate: 0,
    transition: { duration: 0.3 },
  },
  exit: (direction: 'left' | 'right') => ({
    x: direction === 'right' ? '150%' : '-150%',
    opacity: 0,
    rotate: direction === 'right' ? 30 : -30,
    transition: { duration: 0.3 },
  }),
};

export default function MovieCard({ movie, isActive, dragHandlers, lastSwipe }: MovieCardProps) {
  return (
    <motion.div
      className={`absolute w-full h-full ${isActive ? 'pointer-events-auto' : 'pointer-events-none'}`}
      drag={isActive ? "x" : false}
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.5}
      onDragEnd={dragHandlers.onDragEnd}
      custom={lastSwipe}
      variants={cardVariants}
      animate={lastSwipe && isActive ? 'exit' : 'visible'}
      style={{
        transformOrigin: 'center bottom'
      }}
      whileDrag={{
        scale: 1.02,
        boxShadow: "0px 10px 30px rgba(0,0,0,0.2)"
      }}
    >
      <div className="relative w-full h-full rounded-2xl overflow-hidden shadow-2xl bg-card border">
        <Image
          src={movie.posterUrl}
          alt={`Poster for ${movie.title}`}
          data-ai-hint="movie poster"
          fill
          className="object-cover"
          sizes="(max-width: 640px) 90vw, 384px"
          priority={isActive}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-4 text-white">
          <h2 className="text-2xl font-bold">{movie.title} <span className="font-light text-xl text-neutral-300">({movie.release_year})</span></h2>
          <div className="flex items-center gap-4 mt-2 mb-3">
            <div className="flex items-center gap-1">
              <Star className="w-5 h-5 text-yellow-400" fill="currentColor" />
              <span className="font-bold">{movie.rating.toFixed(1)}</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {movie.genres.slice(0,2).map(genre => <Badge key={genre} variant="secondary">{genre}</Badge>)}
            </div>
          </div>
          <div className="flex items-center gap-2 mb-2">
             <Tv className="w-5 h-5 text-muted-foreground" />
             <p className="text-sm font-semibold">Available on:</p>
          </div>
          <div className="flex flex-wrap gap-2 items-center">
            {movie.streaming_platforms.map(platform => (
              <Badge key={platform.name} variant="outline" className="bg-white/20 backdrop-blur-sm text-white border-white/30">
                {platform.name}
              </Badge>
            ))}
            {movie.streaming_platforms.length === 0 && <p className="text-sm text-muted-foreground">No streaming platforms found.</p>}
          </div>
          <div className="mt-4">
            <MovieDetailsSheet movie={movie} />
          </div>
        </div>
      </div>
    </motion.div>
  );
}

const _framer = { motion };
