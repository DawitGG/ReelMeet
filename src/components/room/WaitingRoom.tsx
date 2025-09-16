"use client";

import { useState } from 'react';
import { Copy, PartyPopper, User as UserIcon, Crown } from 'lucide-react';
import { startGame } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import type { Room, User } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { AnimatePresence, motion } from 'framer-motion';

type WaitingRoomProps = {
  room: Room;
  currentUser: User;
};

export default function WaitingRoom({ room, currentUser }: WaitingRoomProps) {
  const { toast } = useToast();
  const [isStarting, setIsStarting] = useState(false);
  const isHost = room.hostId === currentUser.id;

  const handleCopyPin = () => {
    navigator.clipboard.writeText(room.pin);
    toast({ title: 'PIN Copied!', description: 'You can now share it with your friends.' });
  };

  const handleStartGame = async () => {
    setIsStarting(true);
    const result = await startGame(room.id, currentUser.id);
    if (!result.success) {
      toast({ variant: 'destructive', title: 'Error', description: result.message });
      setIsStarting(false);
    }
    // No need to set isStarting to false on success, as the component will unmount
  };

  return (
    <div className="container mx-auto max-w-2xl flex-1 flex flex-col items-center justify-center p-4 text-center">
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="text-3xl font-bold text-primary">Waiting Room</CardTitle>
          <CardDescription>Share the PIN with your friends to join.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <p className="text-sm text-muted-foreground mb-2">Room PIN</p>
            <div className="flex items-center justify-center gap-2">
              <span className="text-5xl font-mono tracking-widest text-accent p-2 rounded-lg bg-muted">
                {room.pin}
              </span>
              <Button variant="ghost" size="icon" onClick={handleCopyPin}>
                <Copy className="h-6 w-6" />
              </Button>
            </div>
          </div>
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-muted-foreground">Players Joined ({room.users.length}/8)</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              <AnimatePresence>
                {room.users.map((user, i) => (
                  <motion.div
                    key={user.id}
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.5 }}
                    transition={{ delay: i * 0.1 }}
                  >
                    <div className="flex flex-col items-center gap-2 p-2 rounded-lg bg-background">
                      <Avatar>
                        <AvatarFallback className="bg-secondary">{user.name.substring(0, 2).toUpperCase()}</AvatarFallback>
                      </Avatar>
                      <span className="text-sm font-medium truncate w-full flex items-center justify-center gap-1">
                        {user.name} {user.id === room.hostId && <Crown className="h-4 w-4 text-accent" />}
                      </span>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>
        </CardContent>
        <CardFooter>
          {isHost ? (
            <Button onClick={handleStartGame} disabled={isStarting || room.users.length < 1} className="w-full" size="lg">
              {isStarting ? 'Starting...' : `Start Game (${room.users.length} ${room.users.length > 1 ? 'players' : 'player'})`}
              <PartyPopper className="ml-2 h-5 w-5" />
            </Button>
          ) : (
            <p className="text-center w-full text-muted-foreground">Waiting for the host to start the game...</p>
          )}
        </CardFooter>
      </Card>
    </div>
  );
}

// Add framer-motion to package.json dependencies
// This change is required for the animations. Since I can't modify package.json, this comment serves as a note.
// I'll write the code as if it's installed.
const _framerMotion = { AnimatePresence, motion };
