'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader, Swords, Shield, Star } from 'lucide-react';
import { BattleOutput } from '@/ai/flows/battle-flow';

interface PetBattleArenaCardProps {
  petName: string;
  isBattling: boolean;
  battleResult: BattleOutput | null;
  onStartBattle: () => void;
  onClaimVictory: (xp: number) => void;
}

const XP_REWARD = 50;

export function PetBattleArenaCard({
  petName,
  isBattling,
  battleResult,
  onStartBattle,
  onClaimVictory,
}: PetBattleArenaCardProps) {
  const isWinner = battleResult?.winner === petName;
  
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Swords className="text-primary" />
          Battle Arena
        </CardTitle>
        <CardDescription>
          Test your pet's strength against challengers.
        </CardDescription>
      </CardHeader>
      <CardContent className="min-h-[150px] flex items-center justify-center">
        {isBattling ? (
          <div className="flex flex-col items-center gap-4 text-center">
            <Loader className="animate-spin h-8 w-8 text-primary" />
            <p className="text-muted-foreground">The battle is underway...</p>
          </div>
        ) : battleResult ? (
          <div className="w-full space-y-4">
            <h3 className="text-lg font-bold text-center">
                {isWinner ? (
                    <span className="flex items-center justify-center gap-2 text-green-400">
                        <Star /> Victory!
                    </span>
                ) : (
                    <span className="flex items-center justify-center gap-2 text-red-400">
                        <Shield /> Defeat
                    </span>
                )}
            </h3>
            <ul className="space-y-2 list-disc list-inside text-sm text-muted-foreground bg-secondary/50 p-4 rounded-md max-h-40 overflow-y-auto">
              {battleResult.battleLog.map((log, index) => (
                <li key={index}>{log}</li>
              ))}
            </ul>
          </div>
        ) : (
          <div className="text-center">
            <p className="text-muted-foreground">
              Your pet is ready for a new challenge.
            </p>
          </div>
        )}
      </CardContent>
      <CardFooter className="flex-col gap-2">
        {battleResult ? (
          isWinner ? (
            <Button className="w-full" onClick={() => onClaimVictory(XP_REWARD)}>
              Claim {XP_REWARD} XP Reward
            </Button>
          ) : (
             <Button className="w-full" variant="outline" onClick={() => onStartBattle()}>
              Try Again
            </Button>
          )
        ) : (
          <Button className="w-full" onClick={onStartBattle} disabled={isBattling}>
            <Swords className="mr-2" />
            Fight a Rogue Drone
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}
