
/**
 * @fileoverview A component that provides the UI for the Battle Arena feature.
 * It allows users to select an opponent and initiate a battle. It handles
 * the display of the battle in progress, the results, and the final outcome.
 *
 * @param {PetBattleArenaCardProps} props - The props for the component.
 * @param {OpponentType[]} props.opponents - An array of possible opponents.
 * @param {OpponentType | null} props.selectedOpponent - The currently selected opponent.
 * @param {(opponent: OpponentType | null) => void} props.onSelectOpponent - Callback to select an opponent.
 * @param {boolean} props.isBattling - Flag indicating if a battle is in progress.
 * @param {BattleOutput | null} props.battleResult - The result of the completed battle.
 * @param {() => void} props.onFinishBattle - Callback to handle the conclusion of the battle.
 * @param {string} props.battleEnvironment - The environment where the battle takes place.
 * @returns {JSX.Element} The rendered card component.
 */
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
import { Loader, ChevronRight, Globe, Lock } from 'lucide-react';
import { BattleOutput } from '@/ai/flows/battle-flow';
import { OpponentType, PetType } from '@/context/PetContext';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import { BattleIcon } from '../icons/BattleIcon';

interface PetBattleArenaCardProps {
  pet: PetType;
  opponents: OpponentType[];
  selectedOpponent: OpponentType | null;
  onSelectOpponent: (opponent: OpponentType | null) => void;
  isBattling: boolean;
  battleResult: BattleOutput | null;
  onFinishBattle: () => void;
  battleEnvironment: string;
}

const MIN_BATTLE_LEVEL = 3;

export function PetBattleArenaCard({
  pet,
  opponents,
  selectedOpponent,
  onSelectOpponent,
  isBattling,
  battleResult,
  onFinishBattle,
  battleEnvironment,
}: PetBattleArenaCardProps) {
  const isLocked = pet.level < MIN_BATTLE_LEVEL;

  const getOutcomeMessage = () => {
    if (!battleResult) return null;
    if (battleResult.winner === 'player') {
      return (
        <h3 className="text-lg font-bold flex items-center justify-center gap-2 text-green-400">
          Victory!
        </h3>
      );
    }
    return (
      <h3 className="text-lg font-bold flex items-center justify-center gap-2 text-red-400">
        Defeat!
      </h3>
    );
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BattleIcon className="text-primary" />
          Battle Arena
        </CardTitle>
        <CardDescription>
          Challenge other critters to test your pet's strength and earn rewards.
        </CardDescription>
      </CardHeader>
      <CardContent className="min-h-[200px] flex flex-col items-center justify-center">
        {isLocked ? (
          <div className="flex flex-col items-center gap-4 text-center">
            <Lock className="h-8 w-8 text-muted-foreground" />
            <p className="font-bold text-lg">Arena Locked</p>
            <p className="text-muted-foreground">
              Your pet must reach Level {MIN_BATTLE_LEVEL} to enter the Battle Arena.
            </p>
          </div>
        ) : isBattling && !battleResult ? (
          <div className="flex flex-col items-center gap-4 text-center">
            <Loader className="animate-spin h-8 w-8 text-primary" />
            <p className="text-muted-foreground">Battle in progress...</p>
            <p className="text-sm text-muted-foreground flex items-center gap-2">
              <Globe className="h-4 w-4" />
              Environment:{' '}
              <span className="font-semibold text-foreground">
                {battleEnvironment}
              </span>
            </p>
          </div>
        ) : battleResult ? (
          <div className="w-full space-y-4 text-center">
            {getOutcomeMessage()}
            <p className="text-sm text-muted-foreground flex items-center justify-center gap-2">
              <Globe className="h-4 w-4" />
              Fought in:{' '}
              <span className="font-semibold text-foreground">
                {battleEnvironment}
              </span>
            </p>
            <div className="text-base text-muted-foreground bg-secondary/50 p-4 rounded-md">
              <p>{battleResult.battleLog}</p>
            </div>
          </div>
        ) : (
          <div className="w-full space-y-4">
            <h4 className="font-semibold text-center">Choose Your Opponent</h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {opponents.map((opp) => (
                <div
                  key={opp.id}
                  onClick={() => onSelectOpponent(opp)}
                  className={cn(
                    'p-3 border-2 rounded-lg cursor-pointer transition-all text-center',
                    selectedOpponent?.id === opp.id
                      ? 'border-primary bg-primary/10'
                      : 'border-transparent hover:border-primary/50'
                  )}
                >
                  <Image
                    src={opp.image}
                    alt={opp.name}
                    width={80}
                    height={80}
                    className="rounded-full mx-auto mb-2 shadow-md"
                    data-ai-hint={opp.dataAiHint}
                  />
                  <p className="font-bold">{opp.name}</p>
                  <p className="text-sm text-muted-foreground">
                    Lvl {opp.level} {opp.species}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
      <CardFooter>
        {isLocked ? (
           <Button className="w-full" disabled>
             Locked
           </Button>
        ) : battleResult ? (
          <Button className="w-full" onClick={onFinishBattle}>
            Claim Reward <ChevronRight className="ml-2" />
          </Button>
        ) : (
          <Button
            className="w-full"
            onClick={() => onSelectOpponent(selectedOpponent)}
            disabled={isBattling || !selectedOpponent}
          >
            <BattleIcon className="mr-2" />
            Start Battle
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}
