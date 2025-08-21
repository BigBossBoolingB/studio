
'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { PetType } from '@/context/PetContext';
import { IntelligenceIcon } from '../icons/IntelligenceIcon';
import { StrengthIcon } from '../icons/StrengthIcon';
import { AgilityIcon } from '../icons/AgilityIcon';
import { VitalityIcon } from '../icons/VitalityIcon';
import { CharismaIcon } from '../icons/CharismaIcon';

interface PetAttributesCardProps {
  attributes: PetType['attributes'];
}

export function PetAttributesCard({ attributes }: PetAttributesCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Core Blueprint</CardTitle>
        <CardDescription>
          These are the pet's immutable, foundational stats that it was born with. They represent its innate potential.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid grid-cols-2 gap-4">
        <div className="flex items-center gap-2">
          <StrengthIcon className="text-accent" />
          <span className="font-semibold">Strength:</span>
          <span>{attributes.strength}</span>
        </div>
        <div className="flex items-center gap-2">
          <AgilityIcon className="text-accent" />
          <span className="font-semibold">Agility:</span>
          <span>{attributes.agility}</span>
        </div>
        <div className="flex items-center gap-2">
          <IntelligenceIcon className="text-accent" />
          <span className="font-semibold">Intelligence:</span>
          <span>{attributes.intelligence}</span>
        </div>
        <div className="flex items-center gap-2">
          <VitalityIcon className="text-accent" />
          <span className="font-semibold">Vitality:</span>
          <span>{attributes.vitality}</span>
        </div>
        <div className="flex items-center gap-2">
          <CharismaIcon className="text-accent" />
          <span className="font-semibold">Charisma:</span>
          <span>{attributes.charisma}</span>
        </div>
      </CardContent>
    </Card>
  );
}
