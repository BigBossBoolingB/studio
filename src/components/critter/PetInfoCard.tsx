
/**
 * @fileoverview This component displays the primary information about a pet.
 * It includes the pet's name, species, level, image, and current balance of PetCoin (PTCN).
 * It also shows the pet's current XP progress towards the next level and displays any earned badges.
 *
 * @param {PetInfoCardProps} props - The props for the component.
 * @param {PetType} props.pet - The pet data object.
 * @returns {JSX.Element} The rendered card component.
 */
'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import Image from 'next/image';
import { PetType } from '@/context/PetContext';
import { PetBadges } from './PetBadges';
import { Badge } from '../ui/badge';

interface PetInfoCardProps {
  pet: PetType;
  isForSale: boolean;
}

export function PetInfoCard({ pet, isForSale }: PetInfoCardProps) {
  return (
    <Card className="glowing-border-hover">
      <CardHeader>
        <div className="flex justify-between items-start">
            <div>
              <CardTitle>{pet.name}</CardTitle>
              <CardDescription>
              Level {pet.level} {pet.species}
              </CardDescription>
            </div>
            <div className="text-right">
                <div className="font-bold text-lg text-primary">{pet.ptcn} PTCN</div>
                <div className="text-xs text-muted-foreground">Balance</div>
            </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="relative mb-4">
          <Image
            src={pet.image}
            alt={pet.name}
            width={400}
            height={400}
            className="rounded-lg shadow-md w-full aspect-square object-cover"
            data-ai-hint="robot dog"
          />
          <PetBadges badges={pet.badges} />
          {isForSale && (
            <Badge className="absolute top-2 right-2" variant="destructive">For Sale</Badge>
          )}
        </div>
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="font-semibold">XP</span>
            <span>{pet.xp} / 100</span>
          </div>
          <Progress value={pet.xp} />
        </div>
      </CardContent>
    </Card>
  );
}

