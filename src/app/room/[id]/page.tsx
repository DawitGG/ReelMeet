import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { notFound } from 'next/navigation';
import RoomPage from '@/components/room/RoomPage';
import type { Room } from '@/lib/types';
import type { Timestamp } from 'firebase/firestore';

type PageProps = {
  params: { id: string };
};

// Helper to serialize Firestore Timestamps
const serializeTimestamps = (obj: any): any => {
  if (obj instanceof Timestamp) {
    return obj.toMillis();
  }
  if (Array.isArray(obj)) {
    return obj.map(serializeTimestamps);
  }
  if (obj !== null && typeof obj === 'object') {
    return Object.keys(obj).reduce((acc, key) => {
      acc[key] = serializeTimestamps(obj[key]);
      return acc;
    }, {} as { [key: string]: any });
  }
  return obj;
};

export default async function Page({ params }: PageProps) {
  const roomRef = doc(db, 'rooms', params.id);
  const roomSnap = await getDoc(roomRef);

  if (!roomSnap.exists()) {
    notFound();
  }

  const roomData = roomSnap.data() as Room;
  const initialRoom = {
    ...roomData,
    id: roomSnap.id,
    createdAt: serializeTimestamps(roomData.createdAt)
  };
  
  return <RoomPage initialRoom={initialRoom} />;
}
