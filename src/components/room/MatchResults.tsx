"use client";

import Image from 'next/image';
import type { Movie, Room, SwipeData } from '@/lib/types';
import { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Crown, Trophy } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import MovieDetailsSheet from './MovieDetailsSheet';

type MatchResultsProps = {
  room: Room;
  swipes: SwipeData[];
  movies: Movie[];
};

type Match = {
  movie: Movie;
  likes: string[]; // userIds
};

export default function MatchResults({ room, swipes, movies }: MatchResultsProps) {
  const matches = useMemo(() => {
    const rightSwipes = swipes.filter(s => s.direction === 'right');
    const movieLikes: Record<string, string[]> = {};

    for (const swipe of rightSwipes) {
      if (!movieLikes[swipe.movieId]) {
        movieLikes[swipe.movieId] = [];
      }
      if (!movieLikes[swipe.movieId].includes(swipe.userId)) {
        movieLikes[swipe.movieId].push(swipe.userId);
      }
    }

    const calculatedMatches: Match[] = [];
    for (const movieId in movieLikes) {
      if (movieLikes[movieId].length >= 2) {
        const movie = movies.find(m => m.id === movieId);
        if (movie) {
          calculatedMatches.push({
            movie,
            likes: movieLikes[movieId],
          });
        }
      }
    }

    return calculatedMatches.sort((a, b) => b.likes.length - a.likes.length);
  }, [swipes, movies]);

  return (
    <div className="container mx-auto max-w-4xl flex-1 p-4">
      <div className="text-center my-8">
        <Trophy className="h-16 w-16 text-accent mx-auto mb-4" />
        <h1 className="text-4xl font-bold tracking-tight">It's a Match!</h1>
        <p className="text-muted-foreground mt-2">Here are the movies you and your friends both liked.</p>
      </div>
      
      {matches.length > 0 ? (
        <div className="space-y-6">
          {matches.map(({ movie, likes }) => (
            <Card key={movie.id} className="flex flex-col md:flex-row overflow-hidden">
              <div className="md:w-1/4 relative min-h-[200px] md:min-h-0">
                <Image
                  src={movie.posterUrl}
                  alt={movie.title}
                  data-ai-hint="movie poster"
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 25vw"
                />
              </div>
              <div className="flex-1">
                <CardHeader>
                  <CardTitle className="text-2xl">{movie.title} ({movie.release_year})</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Badge className="text-lg bg-accent text-accent-foreground">{likes.length} / {room.users.length} liked this</Badge>
                  </div>
                  <div>
                    <p className="font-semibold mb-2">Liked by:</p>
                    <div className="flex flex-wrap gap-2">
                      {likes.map(userId => {
                        const user = room.users.find(u => u.id === userId);
                        return (
                          <div key={userId} className="flex items-center gap-2 bg-secondary p-1 rounded-full pr-3">
                            <Avatar className="h-6 w-6">
                              <AvatarFallback className="text-xs">{user?.name.substring(0, 2).toUpperCase()}</AvatarFallback>
                            </Avatar>
                            <span className="text-sm">{user?.name}</span>
                            {user?.id === room.hostId && <Crown className="h-4 w-4 text-accent" />}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                  <div className="pt-2">
                     <MovieDetailsSheet movie={movie} />
                  </div>
                </CardContent>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-16 px-4 border-2 border-dashed rounded-lg">
          <h2 className="text-2xl font-semibold">No Matches Found</h2>
          <p className="text-muted-foreground mt-2">Looks like you all have very unique tastes! Try another round?</p>
          <Button onClick={() => window.location.href = '/'} className="mt-6">Create New Room</Button>
        </div>
      )}
    </div>
  );
}
