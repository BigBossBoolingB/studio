"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import type { PetStatus } from "@/lib/types";
import { Utensils, Zap, Heart } from "lucide-react";

interface PetStatusProps {
  status: PetStatus;
}

const moodConfig = {
  Happy: { color: "text-primary", emoji: '😄' },
  Neutral: { color: "text-muted-foreground", emoji: '😐' },
  Sad: { color: "text-destructive", emoji: '😢' },
};

export function PetStatusComponent({ status }: PetStatusProps) {
  const currentMood = moodConfig[status.mood];

  return (
    <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300">
      <CardHeader>
        <CardTitle className="text-2xl font-headline">Status</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex items-center gap-4">
          <Utensils className="h-6 w-6 text-accent" />
          <div className="w-full">
            <div className="flex justify-between mb-1">
              <span className="text-sm font-medium text-foreground">Hunger</span>
              <span className="text-sm text-muted-foreground">{Math.round(status.hunger)}%</span>
            </div>
            <Progress value={status.hunger} className="h-3" />
          </div>
        </div>
        <div className="flex items-center gap-4">
          <Zap className="h-6 w-6 text-accent" />
          <div className="w-full">
            <div className="flex justify-between mb-1">
              <span className="text-sm font-medium text-foreground">Energy</span>
              <span className="text-sm text-muted-foreground">{Math.round(status.energy)}%</span>
            </div>
            <Progress value={status.energy} className="h-3" />
          </div>
        </div>
        <div className="flex items-center gap-4">
          <Heart className="h-6 w-6 text-accent" />
          <div className="w-full">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium text-foreground">Mood</span>
              <span className={`text-sm font-bold ${currentMood.color}`}>
                {status.mood} {currentMood.emoji}
              </span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
