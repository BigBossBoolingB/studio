
'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { PetType } from '@/context/PetContext';
import { FireIcon } from '../icons/FireIcon';
import { WaterIcon } from '../icons/WaterIcon';
import { TechIcon } from '../icons/TechIcon';
import { NatureIcon } from '../icons/NatureIcon';

interface PetElementalAffinityCardProps {
  elementalAffinity: PetType['elementalAffinity'];
}

const elementIcons: { [key: string]: React.ElementType } = {
    Fire: FireIcon,
    Water: WaterIcon,
    Tech: TechIcon,
    Nature: NatureIcon,
    Light: NatureIcon, // Placeholder
    Shadow: NatureIcon, // Placeholder
};

export function PetElementalAffinityCard({ elementalAffinity }: PetElementalAffinityCardProps) {
  const Icon = elementIcons[elementalAffinity] || NatureIcon;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Elemental Affinity</CardTitle>
        <CardDescription>
          The pet's core elemental nature, which influences its strengths and weaknesses.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-4 text-2xl font-bold">
            <Icon className="h-8 w-8 text-accent"/>
            <span>{elementalAffinity}</span>
        </div>
      </CardContent>
    </Card>
  );
}
