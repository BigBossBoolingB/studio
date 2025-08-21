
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
import Image from 'next/image';
import { usePet } from '@/context/PetContext';
import { MoodIcon } from '../icons/MoodIcon';
import { HungerIcon } from '../icons/HungerIcon';
import { EnergyIcon } from '../icons/EnergyIcon';
import { HappinessIcon } from '../icons/HappinessIcon';
import { HygieneIcon } from '../icons/HygieneIcon';
import { SocialIcon } from '../icons/SocialIcon';

export function PetStatusCard() {
  const { pet, inventory, handleInteraction } = usePet();

  if (!pet) return null;

  const { status } = pet;

  const getProgressColor = (value: number) => {
    if (value > 60) return "bg-green-500";
    if (value > 30) return "bg-yellow-500";
    return "bg-red-500";
  }

  const findBestItem = (type: 'food' | 'toy' | 'grooming' | 'social') => {
    const items = inventory.filter(item => item.type === type);
    if (items.length === 0) return undefined;
    return items.sort((a, b) => b.value - a.value)[0];
  };

  const foodItem = findBestItem('food');
  const toyItem = findBestItem('toy');
  const groomingItem = findBestItem('grooming');
  const socialItem = findBestItem('social');

  const renderButtonIcon = (item: ReturnType<typeof findBestItem>) => {
    if (!item) return null;
    return <Image src={item.image} alt={item.name} width={16} height={16} className="mr-2 object-contain" />
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Status</CardTitle>
        <CardDescription>The current well-being of your pet. Interact with your pet to improve its status.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MoodIcon className="text-pink-400" />
            <span>Mood</span>
          </div>
          <Progress value={status.mood} className="w-1/2" indicatorClassName={getProgressColor(status.mood)}/>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <HungerIcon className="text-yellow-400" />
            <span>Hunger</span>
          </div>
          <Progress value={status.hunger} className="w-1/2" indicatorClassName={getProgressColor(status.hunger)}/>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <EnergyIcon className="text-blue-400" />
            <span>Energy</span>
          </div>
          <Progress value={status.energy} className="w-1/2" indicatorClassName={getProgressColor(status.energy)}/>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <HappinessIcon className="text-teal-400" />
            <span>Happiness</span>
          </div>
          <Progress value={status.happiness} className="w-1/2" indicatorClassName={getProgressColor(status.happiness)}/>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <HygieneIcon className="text-purple-400" />
            <span>Hygiene</span>
          </div>
          <Progress value={status.hygiene} className="w-1/2" indicatorClassName={getProgressColor(status.hygiene)}/>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <SocialIcon className="text-orange-400" />
            <span>Social</span>
          </div>
          <Progress value={status.social} className="w-1/2" indicatorClassName={getProgressColor(status.social)}/>
        </div>
      </CardContent>
      <CardFooter className="grid grid-cols-2 gap-2">
          <Button onClick={() => foodItem && handleInteraction(foodItem)} disabled={!foodItem} size="sm">
            {renderButtonIcon(foodItem)}
            Feed
          </Button>
          <Button onClick={() => toyItem && handleInteraction(toyItem)} disabled={!toyItem} size="sm">
            {renderButtonIcon(toyItem)}
            Play
          </Button>
          <Button onClick={() => groomingItem && handleInteraction(groomingItem)} disabled={!groomingItem} size="sm">
            {renderButtonIcon(groomingItem)}
            Groom
          </Button>
          <Button onClick={() => socialItem && handleInteraction(socialItem)} disabled={!socialItem} size="sm">
            {renderButtonIcon(socialItem)}
            Socialize
          </Button>
      </CardFooter>
    </Card>
  );
}
