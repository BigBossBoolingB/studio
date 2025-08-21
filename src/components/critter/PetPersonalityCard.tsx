
'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { PetType } from '@/context/PetContext';

interface PetPersonalityCardProps {
  traits: PetType['personalityTraits'];
}

export function PetPersonalityCard({ traits }: PetPersonalityCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Personality Traits</CardTitle>
        <CardDescription>
          Your pet's personality evolves based on your interactions.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex flex-wrap gap-2">
          {traits.map((trait) => (
            <Badge key={trait} variant="secondary" className="text-lg">
              {trait}
            </Badge>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
