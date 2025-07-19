"use client";

import Image from "next/image";
import { useState } from "react";
import type { Dispatch, SetStateAction } from "react";
import type { Pet } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { customizePet } from "@/ai/flows/pet-customization";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { Sparkles, Edit } from "lucide-react";
import { Skeleton } from "./ui/skeleton";

interface PetProfileProps {
  pet: Pet;
  setPet: Dispatch<SetStateAction<Pet | null>>;
}

export function PetProfile({ pet, setPet }: PetProfileProps) {
  const [name, setName] = useState(pet.name);
  const [isEditing, setIsEditing] = useState(false);
  const [isCustomizing, setIsCustomizing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [customization, setCustomization] = useState<{ suggestedName: string; suggestedTraits: string[] } | null>(null);
  const { toast } = useToast();

  const handleNameChange = () => {
    if (name.trim()) {
        setPet(p => p ? { ...p, name: name.trim() } : null);
        setIsEditing(false);
        toast({ title: "Name updated!", description: `Your pet is now named ${name}.` });
    }
  };
  
  const handleAICustomize = async () => {
    setIsLoading(true);
    setCustomization(null);
    try {
      const petHistory = JSON.stringify(pet.history);
      const result = await customizePet({ petHistory });
      setCustomization(result);
    } catch (error) {
      toast({ variant: "destructive", title: "AI Error", description: "Failed to get suggestions from AI." });
    } finally {
      setIsLoading(false);
    }
  };

  const applyCustomization = () => {
    if (customization) {
      setPet(p => p ? { ...p, name: customization.suggestedName, traits: customization.suggestedTraits } : null);
      setName(customization.suggestedName);
      setIsCustomizing(false);
      setCustomization(null);
      toast({ title: "Pet customized!", description: "Your pet has a new name and traits!" });
    }
  };

  return (
    <>
      <Card className="overflow-hidden shadow-lg hover:shadow-xl transition-shadow duration-300">
        <CardHeader>
           {isEditing ? (
            <div className="flex gap-2 w-full">
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Enter pet's name" onKeyDown={(e) => e.key === 'Enter' && handleNameChange()} />
              <Button onClick={handleNameChange} size="sm">Save</Button>
              <Button onClick={() => { setIsEditing(false); setName(pet.name); }} size="sm" variant="outline">Cancel</Button>
            </div>
          ) : (
            <div className="flex justify-between items-center">
                <CardTitle className="text-3xl font-headline">
                    {pet.name}
                </CardTitle>
                <Button variant="ghost" size="icon" onClick={() => setIsEditing(true)}>
                    <Edit className="h-5 w-5" />
                    <span className="sr-only">Edit Name</span>
                </Button>
            </div>
          )}
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center gap-4">
            <div className="relative w-full aspect-square max-w-[300px] mx-auto rounded-lg overflow-hidden border-4 border-primary/20 shadow-inner bg-secondary">
              <Image src={pet.image} alt={pet.name} fill className="object-cover" data-ai-hint="cute monster" />
            </div>
            <Button onClick={() => setIsCustomizing(true)} className="w-full bg-accent hover:bg-accent/90 text-accent-foreground">
              <Sparkles className="mr-2 h-4 w-4" />
              AI Customization
            </Button>
          </div>
        </CardContent>
      </Card>
      
      <Dialog open={isCustomizing} onOpenChange={(open) => {
          if (!open) {
              setCustomization(null);
          }
          setIsCustomizing(open);
      }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>AI Pet Customization</DialogTitle>
            <DialogDescription>Let our AI suggest a name and personality for your pet based on its history.</DialogDescription>
          </DialogHeader>
          {isLoading ? (
            <div className="space-y-4 py-8">
                <Skeleton className="h-6 w-1/2 mx-auto" />
                <Skeleton className="h-10 w-3/4 mx-auto" />
            </div>
          ) : customization ? (
            <div className="space-y-4 py-4 animate-in fade-in duration-500">
              <div>
                <h4 className="font-semibold text-accent">Suggested Name:</h4>
                <p className="text-lg font-bold">{customization.suggestedName}</p>
              </div>
              <div>
                <h4 className="font-semibold text-accent">Suggested Traits:</h4>
                <div className="flex flex-wrap gap-2 mt-2">
                  {customization.suggestedTraits.map(trait => <Badge key={trait} variant="default" className="text-base">{trait}</Badge>)}
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-8">
              <Button onClick={handleAICustomize} disabled={isLoading}>
                {isLoading ? 'Thinking...' : 'Get Suggestions'}
              </Button>
            </div>
          )}
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Cancel</Button>
            </DialogClose>
            {customization && (
              <Button onClick={applyCustomization}>Apply Suggestions</Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
