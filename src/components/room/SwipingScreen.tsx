"use client";

import { useState, useMemo, useRef } from 'react';
import { handleSwipe } from '@/app/actions';
import type { Movie, Room } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { useHapticFeedback } from '@/hooks/use-haptic-feedback';
import MovieCard from './MovieCard';
import ActionButtons from './ActionButtons';
import { Loader2 } from 'lucide-react';

type SwipingScreenProps = {
  room: Room;
  movies: Movie[];
  userId: string;
};

const SWIPE_THRESHOLD = 100;

export default function SwipingScreen({ room, movies, userId }: SwipingScreenProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [lastSwipe, setLastSwipe] = useState<'left' | 'right' | null>(null);
  const [isSwiping, setIsSwiping] = useState(false);
  const { toast } = useToast();
  const triggerHaptic = useHapticFeedback();
  
  const currentMovie = movies[currentIndex];

  const canSwipe = currentIndex < movies.length;

  const swipe = async (direction: 'left' | 'right') => {
    if (!canSwipe || isSwiping) return;
    
    setIsSwiping(true);
    setLastSwipe(direction);
    triggerHaptic(direction === 'right' ? 'light' : 'light');

    const movie = movies[currentIndex];

    // Optimistically update UI
    setTimeout(() => {
        setCurrentIndex(prev => prev + 1);
        setLastSwipe(null);
        setIsSwiping(false);
    }, 300); // match animation duration

    try {
      const result = await handleSwipe(room.id, userId, movie.id, direction);
      if (direction === 'right' && result?.isMatch) {
        triggerHaptic('success');
        toast({
          title: "🤖 AI Match Insight!",
          description: result.reason,
        });
      }
    } catch (error) {
      console.error("Swipe failed:", error);
      toast({
        variant: 'destructive',
        title: 'Swipe Failed',
        description: 'Your swipe was not recorded. Please try again.',
      });
      // Here you might want to implement logic to revert the swipe
      setCurrentIndex(prev => prev - 1);
    }
  };

  const dragHandlers = {
    onDragEnd: (event: MouseEvent | TouchEvent | PointerEvent, info: { offset: { x: number, y: number }, velocity: { x: number, y: number } }) => {
      if (isSwiping) return;
      const { offset, velocity } = info;
      if (Math.abs(offset.x) > SWIPE_THRESHOLD || Math.abs(velocity.x) > 500) {
        swipe(offset.x > 0 ? 'right' : 'left');
      }
    },
  };
  
  return (
    <div className="flex-1 flex flex-col items-center justify-center w-full h-full p-4 overflow-hidden">
        <div className="relative w-full max-w-sm aspect-[10/16] flex items-center justify-center">
        {canSwipe ? (
            movies.map((movie, index) => {
              if (index < currentIndex) return null;
              return (
                <MovieCard
                  key={movie.id}
                  movie={movie}
                  isActive={index === currentIndex}
                  dragHandlers={dragHandlers}
                  lastSwipe={lastSwipe}
                />
              );
            }).reverse()
        ) : (
          <div className="text-center p-8 bg-card rounded-lg shadow-lg">
            <Loader2 className="h-10 w-10 animate-spin text-primary mx-auto mb-4" />
            <h2 className="text-2xl font-bold">That's a wrap!</h2>
            <p className="text-muted-foreground">Waiting for others to finish swiping. Results will be shown soon.</p>
          </div>
        )}
        </div>
        
        {canSwipe && (
            <ActionButtons onSwipe={swipe} isDisabled={isSwiping} />
        )}
    </div>
  );
}
