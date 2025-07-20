
'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { BrainCircuit, Dumbbell, HeartPulse, Zap, Smile } from 'lucide-react';
import { PetType } from '@/app/pet/[id]/page';

interface PetAttributesCardProps {
  attributes: PetType['attributes'];
}

export function PetAttributesCard({ attributes }: PetAttributesCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Charter Attributes</CardTitle>
        <CardDescription>
          These are the pet's immutable, foundational stats that it was born with. They represent its innate potential.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid grid-cols-2 gap-4">
        <div className="flex items-center gap-2">
          <Dumbbell className="text-accent" />
          <span className="font-semibold">Strength:</span>
          <span>{attributes.strength}</span>
        </div>
        <div className="flex items-center gap-2">
          <Zap className="text-accent" />
          <span className="font-semibold">Agility:</span>
          <span>{attributes.agility}</span>
        </div>
        <div className="flex items-center gap-2">
          <BrainCircuit className="text-accent" />
          <span className="font-semibold">Intelligence:</span>
          <span>{attributes.intelligence}</span>
        </div>
        <div className="flex items-center gap-2">
          <HeartPulse className="text-accent" />
          <span className="font-semibold">Vitality:</span>
          <span>{attributes.vitality}</span>
        </div>
        <div className="flex items-center gap-2">
          <Smile className="text-accent" />
          <span className="font-semibold">Charisma:</span>
          <span>{attributes.charisma}</span>
        </div>
      </CardContent>
    </Card>
  );
}
