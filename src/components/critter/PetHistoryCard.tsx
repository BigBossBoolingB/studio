
'use client';

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { PetType } from '@/context/PetContext';

interface PetHistoryCardProps {
  history: PetType['interactionHistory'];
}

export function PetHistoryCard({ history }: PetHistoryCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Interaction History</CardTitle>
      </CardHeader>
      <CardContent>
        <ul className="space-y-2 list-disc list-inside text-muted-foreground max-h-60 overflow-y-auto">
          {history.map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
