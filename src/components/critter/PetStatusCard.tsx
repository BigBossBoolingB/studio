'use client';

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Heart, ToyBrick, Utensils } from 'lucide-react';
import { PetType } from '@/app/pet/[id]/page';

interface PetStatusCardProps {
  status: PetType['status'];
}

export function PetStatusCard({ status }: PetStatusCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Status</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Heart className="text-pink-400" />
            <span>Mood</span>
          </div>
          <Progress value={status.mood} className="w-1/2" />
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Utensils className="text-yellow-400" />
            <span>Hunger</span>
          </div>
          <Progress value={status.hunger} className="w-1/2" />
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ToyBrick className="text-blue-400" />
            <span>Energy</span>
          </div>
          <Progress value={status.energy} className="w-1/2" />
        </div>
      </CardContent>
    </Card>
  );
}
