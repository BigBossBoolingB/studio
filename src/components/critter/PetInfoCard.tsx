
'use client';

import { useState } from 'react';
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
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Pencil, Check } from 'lucide-react';

interface PetInfoCardProps {
  pet: PetType;
  onRename: (newName: string) => void;
}

export function PetInfoCard({ pet, onRename }: PetInfoCardProps) {
  const [isEditingName, setIsEditingName] = useState(false);
  const [newName, setNewName] = useState(pet.name);

  const handleSaveName = () => {
    if (newName.trim()) {
      onRename(newName.trim());
      setIsEditingName(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSaveName();
    }
  };


  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-start">
            <div>
              <div className="flex items-center gap-2">
                {isEditingName ? (
                   <div className="flex items-center gap-2">
                     <Input 
                        value={newName} 
                        onChange={(e) => setNewName(e.target.value)}
                        onKeyDown={handleKeyDown}
                        className="h-9"
                    />
                     <Button size="icon" className="h-9 w-9" onClick={handleSaveName}><Check /></Button>
                   </div>
                ) : (
                  <>
                    <CardTitle>{pet.name}</CardTitle>
                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setIsEditingName(true)}>
                      <Pencil />
                    </Button>
                  </>
                )}
              </div>
              <CardDescription>
              Level {pet.level} {pet.species}
              </CardDescription>
            </div>
            <div className="text-right">
                <div className="font-bold text-lg text-primary">{pet.bits} BITS</div>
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
