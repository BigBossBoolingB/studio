
'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { Heart, Utensils, Zap, Sparkles, HandSoap, Users } from 'lucide-react';
import { PetType, InventoryItemType } from '@/app/pet/[id]/page';

interface PetStatusCardProps {
  status: PetType['status'];
  inventory: InventoryItemType[];
  onInteract: (item: InventoryItemType) => void;
}

export function PetStatusCard({ status, inventory, onInteract }: PetStatusCardProps) {
  const getProgressColor = (value: number) => {
    if (value > 60) return "bg-green-500";
    if (value > 30) return "bg-yellow-500";
    return "bg-red-500";
  }

  const findBestItem = (type: 'food' | 'toy' | 'grooming' | 'social'): InventoryItemType | undefined => {
    const items = inventory.filter(item => item.type === type);
    if (items.length === 0) return undefined;
    return items.sort((a, b) => b.value - a.value)[0];
  };

  const foodItem = findBestItem('food');
  const toyItem = findBestItem('toy');
  const groomingItem = findBestItem('grooming');
  const socialItem = findBestItem('social');

  return (
    <Card>
      <CardHeader>
        <CardTitle>Status</CardTitle>
        <CardDescription>The current well-being of your pet. Interact with your pet to improve its status.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Heart className="text-pink-400" />
            <span>Mood</span>
          </div>
          <Progress value={status.mood} className="w-1/2" indicatorClassName={getProgressColor(status.mood)}/>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Utensils className="text-yellow-400" />
            <span>Hunger</span>
          </div>
          <Progress value={status.hunger} className="w-1/2" indicatorClassName={getProgressColor(status.hunger)}/>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Zap className="text-blue-400" />
            <span>Energy</span>
          </div>
          <Progress value={status.energy} className="w-1/2" indicatorClassName={getProgressColor(status.energy)}/>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="text-teal-400" />
            <span>Happiness</span>
          </div>
          <Progress value={status.happiness} className="w-1/2" indicatorClassName={getProgressColor(status.happiness)}/>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <HandSoap className="text-purple-400" />
            <span>Hygiene</span>
          </div>
          <Progress value={status.hygiene} className="w-1/2" indicatorClassName={getProgressColor(status.hygiene)}/>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="text-orange-400" />
            <span>Social</span>
          </div>
          <Progress value={status.social} className="w-1/2" indicatorClassName={getProgressColor(status.social)}/>
        </div>
      </CardContent>
      <CardFooter className="grid grid-cols-2 gap-2">
          <Button onClick={() => foodItem && onInteract(foodItem)} disabled={!foodItem} size="sm">
            <Utensils className="mr-2 h-4 w-4"/>
            Feed
          </Button>
          <Button onClick={() => toyItem && onInteract(toyItem)} disabled={!toyItem} size="sm">
            <Sparkles className="mr-2 h-4 w-4"/>
            Play
          </Button>
          <Button onClick={() => groomingItem && onInteract(groomingItem)} disabled={!groomingItem} size="sm">
            <HandSoap className="mr-2 h-4 w-4"/>
            Groom
          </Button>
          <Button onClick={() => socialItem && onInteract(socialItem)} disabled={!socialItem} size="sm">
            <Users className="mr-2 h-4 w-4"/>
            Socialize
          </Button>
      </CardFooter>
    </Card>
  );
}
