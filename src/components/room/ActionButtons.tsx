"use client";

import { Button } from '@/components/ui/button';
import { X, Heart } from 'lucide-react';

type ActionButtonsProps = {
  onSwipe: (direction: 'left' | 'right') => void;
  isDisabled: boolean;
};

export default function ActionButtons({ onSwipe, isDisabled }: ActionButtonsProps) {
  return (
    <div className="flex items-center justify-center gap-8 mt-6">
      <Button
        variant="outline"
        size="icon"
        className="h-20 w-20 rounded-full border-2 border-destructive/50 text-destructive hover:bg-destructive/10 disabled:opacity-50"
        onClick={() => onSwipe('left')}
        disabled={isDisabled}
      >
        <X className="h-10 w-10" />
        <span className="sr-only">Dislike</span>
      </Button>
      <Button
        variant="outline"
        size="icon"
        className="h-24 w-24 rounded-full border-2 border-green-500/50 text-green-500 hover:bg-green-500/10 disabled:opacity-50"
        onClick={() => onSwipe('right')}
        disabled={isDisabled}
      >
        <Heart className="h-12 w-12" />
        <span className="sr-only">Like</span>
      </Button>
    </div>
  );
}
