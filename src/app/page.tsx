"use client";

import { useState, useEffect } from "react";
import { PetProfile } from "@/components/pet-profile";
import { PetStatusComponent } from "@/components/pet-status";
import { PersonalityPanel } from "@/components/personality-panel";
import { InteractionHistory } from "@/components/interaction-history";
import type { Pet } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

export default function Home() {
  const [pet, setPet] = useState<Pet | null>(null);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    // Initial pet data. In a real app, this would be fetched.
    const initialPet: Pet = {
      name: "Nebula",
      image: "https://placehold.co/400x400.png",
      traits: ["Curious", "Playful", "Affectionate"],
      history: [
        { action: "Fed", timestamp: new Date(Date.now() - 3 * 3600 * 1000).toISOString(), details: "Ate a Starberry." },
        { action: "Played", timestamp: new Date(Date.now() - 5 * 3600 * 1000).toISOString(), details: "Chased a laser dot." },
        { action: "Quest", timestamp: new Date(Date.now() - 24 * 3600 * 1000).toISOString(), details: "Completed 'Explore the Comet Tail'." },
      ],
      status: {
        hunger: 75,
        energy: 60,
        mood: "Happy",
      },
    };
    setPet(initialPet);
  }, []);

  // Effect to dynamically update pet status
  useEffect(() => {
    if (!pet) return;

    const interval = setInterval(() => {
      const lastFed = pet.history.find(h => h.action === 'Fed')?.timestamp;
      const lastPlayed = pet.history.find(h => h.action === 'Played')?.timestamp;

      const hoursSinceFed = lastFed ? (new Date().getTime() - new Date(lastFed).getTime()) / (1000 * 60 * 60) : 24;
      const hoursSincePlayed = lastPlayed ? (new Date().getTime() - new Date(lastPlayed).getTime()) / (1000 * 60 * 60) : 24;

      const newHunger = Math.max(0, 100 - hoursSinceFed * 5);
      const newEnergy = Math.max(0, 100 - hoursSincePlayed * 4);
      
      let newMood: Pet['status']['mood'] = 'Happy';
      if (newHunger < 50 || newEnergy < 50) newMood = 'Neutral';
      if (newHunger < 20 || newEnergy < 20) newMood = 'Sad';

      setPet(p => p ? { ...p, status: { hunger: newHunger, energy: newEnergy, mood: newMood } } : null);

    }, 60000); // Update every minute

    return () => clearInterval(interval);
  }, [pet]);

  if (!isClient || !pet) {
    return (
      <main className="min-h-screen bg-background text-foreground p-4 sm:p-6 md:p-8">
        <div className="max-w-7xl mx-auto">
          <header className="text-center mb-8">
            <h1 className="text-4xl md:text-5xl font-headline font-bold text-foreground tracking-tight">
              CritterCraft Companion
            </h1>
          </header>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            <div className="lg:col-span-1 flex flex-col gap-8">
              <Card>
                <CardHeader><Skeleton className="h-8 w-1/2" /></CardHeader>
                <CardContent className="flex flex-col items-center gap-4">
                  <Skeleton className="w-full aspect-square max-w-[300px] rounded-lg" />
                  <Skeleton className="h-10 w-full" />
                </CardContent>
              </Card>
              <Card>
                 <CardHeader><Skeleton className="h-8 w-1/3" /></CardHeader>
                 <CardContent className="space-y-6">
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-full" />
                 </CardContent>
              </Card>
            </div>
            <div className="lg:col-span-2 flex flex-col gap-8">
              <Card>
                <CardHeader><Skeleton className="h-8 w-1/3" /></CardHeader>
                <CardContent className="space-y-4">
                  <Skeleton className="h-8 w-full" />
                  <Skeleton className="h-24 w-full" />
                </CardContent>
              </Card>
              <Card>
                <CardHeader><Skeleton className="h-8 w-1/3" /></CardHeader>
                <CardContent><Skeleton className="h-48 w-full" /></CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-background text-foreground p-4 sm:p-6 md:p-8">
      <div className="max-w-7xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-headline font-bold text-foreground tracking-tight">
            CritterCraft Companion
          </h1>
        </header>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          <div className="lg:col-span-1 flex flex-col gap-8">
            <PetProfile pet={pet} setPet={setPet} />
            <PetStatusComponent status={pet.status} />
          </div>
          <div className="lg:col-span-2 flex flex-col gap-8">
            <PersonalityPanel pet={pet} setPet={setPet} />
            <InteractionHistory history={pet.history} />
          </div>
        </div>
      </div>
    </main>
  );
}
