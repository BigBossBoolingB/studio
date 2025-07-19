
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
        <CardTitle>{pet.name}</CardTitle>
        <CardDescription>
          Level {pet.level} {pet.species}
        </CardDescription>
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
