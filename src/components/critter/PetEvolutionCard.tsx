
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
import { Loader, ChevronRight } from 'lucide-react';
import { SuggestTraitsOutput } from '@/ai/flows/suggest-traits-flow';
import { PetType } from '@/context/PetContext';
import { EvolutionIcon } from '../icons/EvolutionIcon';

interface PetEvolutionCardProps {
  isLoading: boolean;
  suggestions: SuggestTraitsOutput | null;
  onGetSuggestions: () => void;
  onAcceptTrait: (trait: string) => void;
  pet: PetType; // Pass the whole pet object
}

export function PetEvolutionCard({
  isLoading,
  suggestions,
  onGetSuggestions,
  onAcceptTrait,
  pet
}: PetEvolutionCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <EvolutionIcon className="text-primary" />
          AI-Powered Evolution
        </CardTitle>
        <CardDescription>
          Suggest new traits for your pet based on its history.
        </CardDescription>
      </CardHeader>
      <CardContent className="min-h-[120px]">
        {isLoading && (
          <div className="flex items-center justify-center p-8">
            <Loader className="animate-spin h-8 w-8 text-primary" />
            <p className="ml-4 text-muted-foreground">
              Analyzing pet history...
            </p>
          </div>
        )}
        {suggestions && (
          <div className="space-y-4">
            {suggestions.suggestedTraits.map((suggestion) => (
              <div
                key={suggestion.trait}
                className="p-4 border rounded-lg flex items-center justify-between"
              >
                <div>
                  <h4 className="font-bold text-lg">{suggestion.trait}</h4>
                  <p className="text-sm text-muted-foreground">
                    {suggestion.reasoning}
                  </p>
                </div>
                <Button
                  size="sm"
                  onClick={() => onAcceptTrait(suggestion.trait)}
                >
                  Accept
                  <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              </div>
            ))}
          </div>
        )}
         {!isLoading && !suggestions && (
          <div className="flex items-center justify-center h-full pt-4">
            <p className="text-muted-foreground text-center">
              Click the button below to get new trait suggestions from our AI Personality Engine.
            </p>
          </div>
        )}
      </CardContent>
      <CardFooter>
        <Button
          onClick={onGetSuggestions}
          disabled={isLoading}
          className="w-full"
        >
          {isLoading ? (
            <Loader className="animate-spin mr-2" />
          ) : (
            <EvolutionIcon className="mr-2" />
          )}
          Get Trait Suggestions
        </Button>
      </CardFooter>
    </Card>
  );
}
