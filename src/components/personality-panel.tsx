"use client";

import { useState } from "react";
import type { Dispatch, SetStateAction } from "react";
import type { Pet } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { suggestTraits } from "@/ai/flows/suggest-traits";
import { BrainCircuit, Sparkles, Check, Plus } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

interface PersonalityPanelProps {
  pet: Pet;
  setPet: Dispatch<SetStateAction<Pet | null>>;
}

interface SuggestedTraits {
  suggestedTraits: string[];
  explanation: string;
}

export function PersonalityPanel({ pet, setPet }: PersonalityPanelProps) {
  const [suggested, setSuggested] = useState<SuggestedTraits | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleSuggestTraits = async () => {
    setIsLoading(true);
    setSuggested(null);
    try {
      const onChainHistory = JSON.stringify(pet.history);
      const currentTraits = pet.traits;
      const petName = pet.name;
      const result = await suggestTraits({ onChainHistory, currentTraits, petName });
      setSuggested(result);
    } catch (error) {
      toast({ variant: "destructive", title: "AI Error", description: "Failed to get trait suggestions." });
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleAcceptTrait = (trait: string) => {
    if (pet.traits.includes(trait)) {
      toast({ variant: 'default', title: 'Trait already exists' });
      return;
    }
    const newTraits = [...pet.traits, trait];
    setPet(p => p ? { ...p, traits: newTraits } : null);
    if(suggested) {
        const newSuggested = suggested.suggestedTraits.filter(t => t !== trait);
        setSuggested({...suggested, suggestedTraits: newSuggested});
    }
    toast({ title: "Trait Added!", description: `Your pet is now ${trait}.` });
  };

  return (
    <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300">
      <CardHeader>
        <div className="flex items-center gap-2">
          <BrainCircuit className="h-6 w-6 text-accent" />
          <CardTitle className="text-2xl font-headline">Personality</CardTitle>
        </div>
        <CardDescription>Your pet's current traits and AI-powered evolution.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="mb-6">
          <h4 className="font-semibold mb-3 text-foreground">Current Traits</h4>
          <div className="flex flex-wrap gap-2">
            {pet.traits.map((trait) => (
              <Badge key={trait} variant="secondary" className="text-lg py-1 px-3 shadow-sm">{trait}</Badge>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <Button onClick={handleSuggestTraits} disabled={isLoading} className="w-full">
            <Sparkles className="mr-2 h-4 w-4" />
            {isLoading ? "Evolving..." : "Evolve Personality with AI"}
          </Button>

          {isLoading && (
            <div className="space-y-4 pt-4">
              <Skeleton className="h-6 w-1/3" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-2/3" />
              <div className="flex gap-2 pt-2">
                <Skeleton className="h-8 w-24" />
                <Skeleton className="h-8 w-24" />
                <Skeleton className="h-8 w-24" />
              </div>
            </div>
          )}

          {suggested && suggested.suggestedTraits.length > 0 && (
            <div className="p-4 bg-primary/10 rounded-lg border border-primary/20 space-y-4 animate-in fade-in duration-500">
              <div>
                <h4 className="font-semibold text-accent">AI Suggestions</h4>
                <p className="text-sm text-muted-foreground">{suggested.explanation}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {suggested.suggestedTraits.map((trait) => (
                  <Button key={trait} size="sm" variant="outline" onClick={() => handleAcceptTrait(trait)} className="bg-background/70">
                    <Plus className="h-4 w-4 mr-2" />
                    {trait}
                  </Button>
                ))}
              </div>
            </div>
          )}
           {suggested && suggested.suggestedTraits.length === 0 && (
            <div className="text-center text-muted-foreground p-4 bg-secondary rounded-lg">
              All suggestions have been added!
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
