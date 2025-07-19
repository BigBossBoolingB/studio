'use client';

import {
  suggestTraits,
  SuggestTraitsOutput,
} from '@/ai/flows/suggest-traits-flow';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import {
  Heart,
  ToyBrick,
  Utensils,
  Sparkles,
  Loader,
  ChevronRight,
  PlusCircle,
  Gamepad2,
  Bone,
  Zap,
  Dumbbell,
  BrainCircuit,
  Shield,
} from 'lucide-react';
import Image from 'next/image';
import { useParams } from 'next/navigation';
import { useState } from 'react';

// Mock data for items - in a real app, this would be part of the user's state
const MOCK_INVENTORY = [
  { id: 'food_1', name: 'Basic Kibble', type: 'food', value: 15, icon: Bone, xp: 5 },
  { id: 'toy_1', name: 'Rubber Ball', type: 'toy', value: 20, icon: Gamepad2, xp: 10 },
  {
    id: 'food_2',
    name: 'Premium Battery Pack',
    type: 'food',
    value: 30,
    icon: Bone,
    xp: 15,
  },
];

// Mock data - in a real app, this would be fetched from a blockchain/database
const MOCK_PET_DATA = {
  id: '1',
  name: 'Sparky',
  species: 'RoboDog',
  owner: '0x123...abc',
  image: 'https://placehold.co/400x400.png',
  level: 5,
  xp: 65,
  attributes: {
    strength: 12,
    agility: 15,
    intelligence: 18,
    vitality: 14,
  },
  status: {
    mood: 80, // out of 100
    hunger: 60,
    energy: 75,
  },
  personalityTraits: ['Loyal', 'Curious'],
  interactionHistory: [
    'Played with Laser Pointer',
    'Fed Premium Battery Pack',
    'Completed the "Mailbot Mayhem" quest',
    'Won a battle against a rogue drone',
    'Patrols the perimeter every hour',
  ],
};

export default function PetProfilePage() {
  const params = useParams();
  const id = params.id as string;

  const [pet, setPet] = useState(MOCK_PET_DATA);
  const [inventory, setInventory] = useState(MOCK_INVENTORY);
  const [suggestions, setSuggestions] = useState<SuggestTraitsOutput | null>(
    null
  );
  const [isLoading, setIsLoading] = useState(false);

  const handleUseItem = (itemId: string) => {
    const item = inventory.find((i) => i.id === itemId);
    if (!item) return;

    let newStatus = { ...pet.status };
    let newHistory = [...pet.interactionHistory];
    let newXp = pet.xp + item.xp;
    let newLevel = pet.level;
    
    // Handle Level up
    if (newXp >= 100) {
        newLevel += 1;
        newXp -= 100;
        newHistory.unshift(`Leveled up to level ${newLevel}!`);
    }


    if (item.type === 'food') {
      newStatus.hunger = Math.min(100, pet.status.hunger + item.value);
      newHistory.unshift(`Fed ${item.name}`);
    } else if (item.type === 'toy') {
      newStatus.energy = Math.max(0, pet.status.energy - item.value / 2); // Playing uses energy
      newStatus.mood = Math.min(100, pet.status.mood + item.value);
      newHistory.unshift(`Played with ${item.name}`);
    }

    setPet({
      ...pet,
      status: newStatus,
      interactionHistory: newHistory,
      xp: newXp,
      level: newLevel,
    });

    // Remove item from inventory
    setInventory(inventory.filter((i) => i.id !== itemId));
  };

  const handleGetSuggestions = async () => {
    setIsLoading(true);
    setSuggestions(null);
    try {
      const result = await suggestTraits({
        species: pet.species,
        currentTraits: pet.personalityTraits,
        interactionHistory: pet.interactionHistory,
      });
      setSuggestions(result);
    } catch (error) {
      console.error('Error getting trait suggestions:', error);
      // Here you might want to show a toast notification
    } finally {
      setIsLoading(false);
    }
  };

  const handleAcceptTrait = (trait: string) => {
    if (!pet.personalityTraits.includes(trait)) {
      setPet({
        ...pet,
        personalityTraits: [...pet.personalityTraits, trait],
        interactionHistory: [
          ...pet.interactionHistory,
          `Learned the '${trait}' trait.`,
        ],
      });
      setSuggestions(null); // Clear suggestions after accepting one
    }
  };

  return (
    <main className="container mx-auto p-4 md:p-8 lg:p-12">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Pet Image and Core Info */}
        <div className="lg:col-span-1 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-3xl">{pet.name}</CardTitle>
              <CardDescription>
                Level {pet.level} {pet.species}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Image
                src={pet.image}
                alt={pet.name}
                width={400}
                height={400}
                className="rounded-lg shadow-md w-full"
                data-ai-hint="robot dog"
              />
              <Separator className="my-4" />
              <div className="space-y-2">
                <h3 className="font-semibold">XP: {pet.xp}/100</h3>
                <Progress value={pet.xp} />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Status</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Heart className="text-pink-400" />
                  <span>Mood</span>
                </div>
                <Progress value={pet.status.mood} className="w-1/2" />
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Utensils className="text-yellow-400" />
                  <span>Hunger</span>
                </div>
                <Progress value={pet.status.hunger} className="w-1/2" />
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ToyBrick className="text-blue-400" />
                  <span>Energy</span>
                </div>
                <Progress value={pet.status.energy} className="w-1/2" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Inventory</CardTitle>
              <CardDescription>Items you can use with your pet.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              {inventory.length > 0 ? (
                inventory.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between p-2 border rounded-lg"
                  >
                    <div className="flex items-center gap-2">
                      <item.icon className="h-5 w-5 text-muted-foreground" />
                      <span>{item.name}</span>
                    </div>
                    <Button size="sm" onClick={() => handleUseItem(item.id)}>
                      Use
                    </Button>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground text-center p-4">
                  No items in inventory.
                </p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Details, Traits, History */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Charter Attributes</CardTitle>
              <CardDescription>
                The core, immutable traits of your pet.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-4">
                <div className="flex items-center gap-2">
                    <Dumbbell className="text-red-400"/>
                    <span className="font-semibold">Strength:</span>
                    <span>{pet.attributes.strength}</span>
                </div>
                <div className="flex items-center gap-2">
                    <Zap className="text-yellow-400"/>
                    <span className="font-semibold">Agility:</span>
                    <span>{pet.attributes.agility}</span>
                </div>
                <div className="flex items-center gap-2">
                    <BrainCircuit className="text-blue-400"/>
                    <span className="font-semibold">Intelligence:</span>
                    <span>{pet.attributes.intelligence}</span>
                </div>
                <div className="flex items-center gap-2">
                    <Shield className="text-green-400"/>
                    <span className="font-semibold">Vitality:</span>
                    <span>{pet.attributes.vitality}</span>
                </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Personality Traits</CardTitle>
              <CardDescription>
                Your pet's personality evolves based on your interactions.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {pet.personalityTraits.map((trait) => (
                  <Badge key={trait} variant="secondary" className="text-lg">
                    {trait}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="text-primary" />
                AI-Powered Evolution
              </CardTitle>
              <CardDescription>
                Suggest new traits for your pet based on its history.
              </CardDescription>
            </CardHeader>
            <CardContent>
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
                        <h4 className="font-bold text-lg">
                          {suggestion.trait}
                        </h4>
                        <p className="text-sm text-muted-foreground">
                          {suggestion.reasoning}
                        </p>
                      </div>
                      <Button
                        size="sm"
                        onClick={() => handleAcceptTrait(suggestion.trait)}
                      >
                        Accept
                        <ChevronRight className="h-4 w-4 ml-1" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
            <CardFooter>
              <Button
                onClick={handleGetSuggestions}
                disabled={isLoading}
                className="w-full"
              >
                {isLoading ? (
                  <Loader className="animate-spin mr-2" />
                ) : (
                  <Sparkles className="mr-2" />
                )}
                Get Trait Suggestions
              </Button>
            </CardFooter>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Interaction History</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 list-disc list-inside text-muted-foreground max-h-60 overflow-y-auto">
                {pet.interactionHistory.map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </main>
  );
}
