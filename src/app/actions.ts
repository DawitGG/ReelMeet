'use server';

import { redirect } from 'next/navigation';
import { db } from '@/lib/firebase';
import { 
  collection, 
  addDoc, 
  query, 
  where, 
  getDocs, 
  doc, 
  updateDoc, 
  arrayUnion, 
  serverTimestamp, 
  getDoc,
  writeBatch,
} from 'firebase/firestore';
import { realtimeMatch } from '@/ai/flows/realtime-match';
import { movies } from '@/lib/movies';
import type { Room, User } from '@/lib/types';
import { revalidatePath } from 'next/cache';

const MAX_USERS = 8;

async function generateUniquePin(): Promise<string> {
  let pin;
  let roomExists = true;
  const roomsRef = collection(db, 'rooms');

  while (roomExists) {
    pin = Math.floor(1000 + Math.random() * 9000).toString();
    const q = query(roomsRef, where('pin', '==', pin), where('status', 'in', ['waiting', 'swiping']));
    const querySnapshot = await getDocs(q);
    roomExists = !querySnapshot.empty;
  }
  return pin;
}

export async function createRoom(userId: string, userName: string): Promise<string> {
  try {
    const pin = await generateUniquePin();
    const movieIds = movies.map(m => m.id).sort(() => 0.5 - Math.random()); // Shuffle movies
    
    const roomPayload: Omit<Room, 'id' | 'createdAt'> & { createdAt: any } = {
      pin,
      hostId: userId,
      users: [{ id: userId, name: userName }],
      status: 'waiting',
      movieIds,
    };

    const roomDocRef = await addDoc(collection(db, 'rooms'), {
      ...roomPayload,
      createdAt: serverTimestamp(),
    });

    return roomDocRef.id;
  } catch (error) {
    console.error("Error creating room:", error);
    throw new Error('Could not create a new room. Please try again.');
  }
}

export async function joinRoom(pin: string, userId: string, userName: string): Promise<string | null> {
  const roomsRef = collection(db, 'rooms');
  const q = query(roomsRef, where('pin', '==', pin), where('status', '==', 'waiting'));
  
  const querySnapshot = await getDocs(q);
  if (querySnapshot.empty) {
    throw new Error('Room not found or has already started.');
  }

  const roomDoc = querySnapshot.docs[0];
  const roomData = roomDoc.data() as Room;

  if (roomData.users.length >= MAX_USERS) {
    throw new Error('This room is full.');
  }

  if (roomData.users.some(user => user.id === userId)) {
    return roomDoc.id;
  }

  await updateDoc(doc(db, 'rooms', roomDoc.id), {
    users: arrayUnion({ id: userId, name: userName }),
  });

  return roomDoc.id;
}

export async function startGame(roomId: string, userId: string): Promise<{success: boolean, message: string}> {
  const roomRef = doc(db, 'rooms', roomId);
  const roomSnap = await getDoc(roomRef);

  if (!roomSnap.exists()) {
    return { success: false, message: 'Room not found.' };
  }

  const room = roomSnap.data() as Room;
  if (room.hostId !== userId) {
    return { success: false, message: 'Only the host can start the game.' };
  }
  if (room.status !== 'waiting') {
    return { success: false, message: 'Game has already started.' };
  }

  await updateDoc(roomRef, { status: 'swiping' });
  revalidatePath(`/room/${roomId}`);
  return { success: true, message: 'Game started!' };
}

export async function handleSwipe(roomId: string, userId: string, movieId: string, direction: 'left' | 'right'): Promise<{ isMatch: boolean; reason: string } | null> {
  const roomRef = doc(db, 'rooms', roomId);
  const swipeRef = doc(db, `rooms/${roomId}/swipes`, `${userId}_${movieId}`);
  const roomSnap = await getDoc(roomRef);

  if (!roomSnap.exists()) {
    throw new Error('Room not found.');
  }

  const batch = writeBatch(db);
  let aiResponse: { isMatch: boolean; reason: string } | null = null;
  const swipeData: any = {
    userId,
    movieId,
    direction,
    timestamp: serverTimestamp(),
  };

  if (direction === 'right') {
    try {
      aiResponse = await realtimeMatch({ userId, movieId, roomId });
      swipeData.isAIMatch = aiResponse.isMatch;
      swipeData.reason = aiResponse.reason;
    } catch (e) {
      console.error('AI match check failed, proceeding with normal swipe.', e);
    }
  }

  batch.set(swipeRef, swipeData);
  await batch.commit();

  // Check if all users have finished swiping to update room status
  await checkCompletion(roomId);

  return aiResponse;
}

async function checkCompletion(roomId: string) {
    const roomRef = doc(db, "rooms", roomId);
    const roomSnap = await getDoc(roomRef);

    if (!roomSnap.exists()) return;

    const roomData = roomSnap.data() as Room & {id: string};
    roomData.id = roomSnap.id;
    
    if (roomData.status !== 'swiping') return;

    const swipesRef = collection(db, "rooms", roomId, "swipes");
    const swipesSnap = await getDocs(swipesRef);

    const userSwipeCounts: {[key: string]: number} = roomData.users.reduce((acc, user) => ({ ...acc, [user.id]: 0 }), {});
    
    swipesSnap.docs.forEach(doc => {
        const swipe = doc.data();
        if(userSwipeCounts[swipe.userId] !== undefined) {
            userSwipeCounts[swipe.userId]++;
        }
    });

    const allFinished = roomData.users.every(user => userSwipeCounts[user.id] === roomData.movieIds.length);

    if (allFinished) {
        await updateDoc(roomRef, { status: "results" });
        revalidatePath(`/room/${roomId}`);
    }
}
