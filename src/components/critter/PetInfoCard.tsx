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
import { Separator } from '@/components/ui/separator';
import Image from 'next/image';
import { PetType } from '@/app/pet/[id]/page';
import { PetBadges } from './PetBadges';

interface PetInfoCardProps {
  pet: PetType;
}

export function PetInfoCard({ pet }: PetInfoCardProps) {
  return (
    <Card>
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
        <div className="relative">
          <Image
            src={pet.image}
            alt={pet.name}
            width={400}
            height={400}
            className="rounded-lg shadow-md w-full"
            data-ai-hint="robot dog"
          />
          <PetBadges badges={pet.badges} />
        </div>
        <Separator className="my-4" />
        <div className="space-y-2">
          <h3 className="font-semibold">XP: {pet.xp}/100</h3>
          <Progress value={pet.xp} />
        </div>
      </CardContent>
    </Card>
  );
}
