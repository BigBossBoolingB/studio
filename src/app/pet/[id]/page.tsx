'use client';

import {
  suggestTraits,
  SuggestTraitsOutput,
} from '@/ai/flows/suggest-traits-flow';
import { useState } from 'react';
import { useParams } from 'next/navigation';

import { PetInfoCard } from '@/components/critter/PetInfoCard';
import { PetStatusCard } from '@/components/critter/PetStatusCard';
import { PetInventoryCard } from '@/components/critter/PetInventoryCard';
import { PetAttributesCard } from '@/components/critter/PetAttributesCard';
import { PetPersonalityCard } from '@/components/critter/PetPersonalityCard';
import { PetEvolutionCard } from '@/components/critter/PetEvolutionCard';
import { PetHistoryCard } from '@/components/critter/PetHistoryCard';
import { Bone, Gamepad2, Medal } from 'lucide-react';
import { PetQuestsCard } from '@/components/critter/PetQuestsCard';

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

const MOCK_QUESTS = [
    {
        id: 'quest_1',
        title: 'Neighborhood Watch',
        description: 'Patrol the perimeter to keep the area safe.',
        reward: { xp: 50 },
        status: 'active',
        icon: Medal,
    },
    {
        id: 'quest_2',
        title: 'Drone Menace',
        description: 'A rogue drone is causing trouble. Take it down!',
        reward: { xp: 75 },
        status: 'active',
        icon: Medal,
    }
]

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

export type PetType = typeof MOCK_PET_DATA;
export type InventoryItemType = typeof MOCK_INVENTORY[0];
export type QuestType = typeof MOCK_QUESTS[0];


export default function PetProfilePage() {
  const params = useParams();
  const id = params.id as string;

  const [pet, setPet] = useState<PetType>(MOCK_PET_DATA);
  const [inventory, setInventory] = useState(MOCK_INVENTORY);
  const [quests, setQuests] = useState(MOCK_QUESTS);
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
    
    if (newXp >= 100) {
        newLevel += 1;
        newXp -= 100;
        newHistory.unshift(`Leveled up to level ${newLevel}!`);
    }

    if (item.type === 'food') {
      newStatus.hunger = Math.min(100, pet.status.hunger + item.value);
      newHistory.unshift(`Fed ${item.name}`);
    } else if (item.type === 'toy') {
      newStatus.energy = Math.max(0, pet.status.energy - item.value / 2);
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

    setInventory(inventory.filter((i) => i.id !== itemId));
  };
  
  const handleCompleteQuest = (questId: string) => {
    const quest = quests.find((q) => q.id === questId);
    if (!quest || quest.status !== 'active') return;

    let newXp = pet.xp + quest.reward.xp;
    let newLevel = pet.level;
    let newHistory = [...pet.interactionHistory];

    newHistory.unshift(`Completed quest: "${quest.title}" and earned ${quest.reward.xp} XP!`);

    while (newXp >= 100) {
        newLevel += 1;
        newXp -= 100;
        newHistory.unshift(`Leveled up to level ${newLevel}!`);
    }

    setPet({
        ...pet,
        xp: newXp,
        level: newLevel,
        interactionHistory: newHistory,
    });

    setQuests(quests.map(q => q.id === questId ? {...q, status: 'completed'} : q));
  }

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
      setSuggestions(null);
    }
  };

  return (
    <main className="container mx-auto p-4 md:p-8 lg:p-12">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 space-y-6">
          <PetInfoCard pet={pet} />
          <PetStatusCard status={pet.status} />
          <PetInventoryCard inventory={inventory} onUseItem={handleUseItem} />
        </div>
        <div className="lg:col-span-2 space-y-6">
          <PetAttributesCard attributes={pet.attributes} />
          <PetPersonalityCard traits={pet.personalityTraits} />
          <PetQuestsCard quests={quests} onCompleteQuest={handleCompleteQuest}/>
          <PetEvolutionCard
            isLoading={isLoading}
            suggestions={suggestions}
            onGetSuggestions={handleGetSuggestions}
            onAcceptTrait={handleAcceptTrait}
          />
          <PetHistoryCard history={pet.interactionHistory} />
        </div>
      </div>
    </main>
  );
}
