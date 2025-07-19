'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { BrainCircuit, Dumbbell, Shield, Zap } from 'lucide-react';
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
          The core, immutable traits of your pet.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid grid-cols-2 gap-4">
        <div className="flex items-center gap-2">
          <Dumbbell className="text-red-400" />
          <span className="font-semibold">Strength:</span>
          <span>{attributes.strength}</span>
        </div>
        <div className="flex items-center gap-2">
          <Zap className="text-yellow-400" />
          <span className="font-semibold">Agility:</span>
          <span>{attributes.agility}</span>
        </div>
        <div className="flex items-center gap-2">
          <BrainCircuit className="text-blue-400" />
          <span className="font-semibold">Intelligence:</span>
          <span>{attributes.intelligence}</span>
        </div>
        <div className="flex items-center gap-2">
          <Shield className="text-green-400" />
          <span className="font-semibold">Vitality:</span>
          <span>{attributes.vitality}</span>
        </div>
      </CardContent>
    </Card>
  );
}
