"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2, PartyPopper, LogIn, AlertTriangle } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { createRoom, joinRoom } from '@/app/actions';
import { useUser } from '@/hooks/use-user';
import PenguinIcon from '@/components/icons/penguin-icon';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

const joinRoomSchema = z.object({
  pin: z.string().length(4, "PIN must be 4 digits.").regex(/^\d{4}$/, "PIN must be numeric."),
});

export default function HomePage() {
  const router = useRouter();
  const { toast } = useToast();
  const { userId, userName } = useUser();
  const [isCreating, setIsCreating] = useState(false);
  const [isJoining, setIsJoining] = useState(false);

  const form = useForm<z.infer<typeof joinRoomSchema>>({
    resolver: zodResolver(joinRoomSchema),
    defaultValues: { pin: "" },
  });

  const handleCreateRoom = async () => {
    if (!userId || !userName) {
        toast({ variant: "destructive", title: "User not identified. Please refresh and try again." });
        return;
    }
    setIsCreating(true);
    try {
      const roomId = await createRoom(userId, userName);
      router.push(`/room/${roomId}`);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "An unexpected error occurred.";
      toast({
        variant: "destructive",
        title: "Failed to create room",
        description: errorMessage,
      });
      setIsCreating(false);
    }
  };

  const handleJoinRoom = async (values: z.infer<typeof joinRoomSchema>) => {
    if (!userId || !userName) {
        toast({ variant: "destructive", title: "User not identified. Please refresh and try again." });
        return;
    }
    setIsJoining(true);
    try {
      const roomId = await joinRoom(values.pin, userId, userName);
      if (roomId) {
        router.push(`/room/${roomId}`);
      } else {
        throw new Error("Room not found or is full.");
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "An unexpected error occurred.";
      form.setError("pin", { type: "manual", message: "Invalid PIN." });
      toast({
        variant: "destructive",
        title: "Failed to join room",
        description: errorMessage,
      });
    } finally {
      setIsJoining(false);
    }
  };

  const isFirebaseMisconfigured = !process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || !process.env.NEXT_PUBLIC_FIREBASE_APP_ID;

  return (
    <div className="flex flex-col items-center justify-center flex-1 p-4">
      <div className="text-center mb-10">
        <div className="flex justify-center items-center gap-4 mb-4">
          <PenguinIcon className="h-16 w-16 text-primary" />
          <h1 className="text-5xl md:text-6xl font-bold tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-primary to-accent">
            ReelMeet
          </h1>
        </div>
        <p className="text-lg text-muted-foreground max-w-md mx-auto">
          Swipe right on movies with friends. Find your next movie night pick, together.
        </p>
      </div>

      {isFirebaseMisconfigured && (
        <Alert variant="destructive" className="max-w-sm mb-8">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Firebase Configuration Error</AlertTitle>
          <AlertDescription>
            The application is not connected to Firebase correctly. Please ensure your
            <code>.env</code> file is set up with your project credentials.
          </AlertDescription>
        </Alert>
      )}

      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>Start a Session</CardTitle>
          <CardDescription>Create a new room or join one with a PIN.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <Button
            onClick={handleCreateRoom}
            disabled={isCreating || isJoining || !userId || isFirebaseMisconfigured}
            className="w-full"
            size="lg"
          >
            {isCreating ? (
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            ) : (
              <PartyPopper />
            )}
            Create a New Room
          </Button>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-card px-2 text-muted-foreground">
                Or Join a Room
              </span>
            </div>
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleJoinRoom)} className="space-y-4">
              <FormField
                control={form.control}
                name="pin"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder="Enter 4-digit PIN"
                        className="text-center text-2xl font-mono h-14 tracking-[0.5em]"
                        maxLength={4}
                        autoComplete="off"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" variant="secondary" disabled={isJoining || isCreating || !userId || isFirebaseMisconfigured} className="w-full" size="lg">
                {isJoining ? (
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                ) : <LogIn />}
                Join Room
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
