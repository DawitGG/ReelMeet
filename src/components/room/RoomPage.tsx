"use client";

import { useEffect, useState } from 'react';
import { onSnapshot, collection, doc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Room, SwipeData } from '@/lib/types';
import WaitingRoom from './WaitingRoom';
import SwipingScreen from './SwipingScreen';
import MatchResults from './MatchResults';
import { useUser } from '@/hooks/use-user';
import { getMovieById } from '@/lib/movies';
import Loading from '@/app/room/[id]/loading';

type RoomPageProps = {
  initialRoom: Room & { createdAt: number };
};

export default function RoomPage({ initialRoom }: RoomPageProps) {
  const [room, setRoom] = useState<Room | null>(initialRoom);
  const [swipes, setSwipes] = useState<SwipeData[]>([]);
  const { userId, userName } = useUser();

  useEffect(() => {
    if (!initialRoom.id) return;

    const unsubRoom = onSnapshot(doc(db, 'rooms', initialRoom.id), (doc) => {
      if (doc.exists()) {
        const roomData = doc.data() as Room;
        // Check if user who is not in room is trying to access
        if (userId && !roomData.users.some(u => u.id === userId) && roomData.status !== 'waiting') {
            window.location.href = '/';
        }
        setRoom({ ...roomData, id: doc.id });
      } else {
        // Room deleted or doesn't exist
        window.location.href = '/';
      }
    });

    const unsubSwipes = onSnapshot(collection(db, 'rooms', initialRoom.id, 'swipes'), (snapshot) => {
        const swipesData = snapshot.docs.map(doc => doc.data() as SwipeData);
        setSwipes(swipesData);
    });

    return () => {
      unsubRoom();
      unsubSwipes();
    };
  }, [initialRoom.id, userId]);

  if (!room || !userId || !userName) {
    return <Loading />;
  }

  const movies = room.movieIds.map(id => getMovieById(id)).filter(Boolean) as NonNullable<typeof movies>;

  if (room.status === 'waiting') {
    return <WaitingRoom room={room} currentUser={{ id: userId, name: userName }} />;
  }

  if (room.status === 'swiping') {
    return <SwipingScreen room={room} movies={movies} userId={userId} />;
  }

  if (room.status === 'results') {
    return <MatchResults room={room} swipes={swipes} movies={movies} />;
  }

  return <Loading />;
}
