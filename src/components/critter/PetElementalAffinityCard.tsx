
'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Flame, Waves, Bot, Leaf } from 'lucide-react';
import { PetType } from '@/app/pet/[id]/page';

interface PetElementalAffinityCardProps {
  elementalAffinity: PetType['elementalAffinity'];
}

const elementIcons: { [key: string]: React.ElementType } = {
    Fire: Flame,
    Water: Waves,
    Tech: Bot,
    Nature: Leaf,
};

export function PetElementalAffinityCard({ elementalAffinity }: PetElementalAffinityCardProps) {
  const Icon = elementIcons[elementalAffinity] || Leaf;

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
