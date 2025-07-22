
/**
 * @fileoverview This file defines the main pet profile page.
 * It serves as the central hub for all interactions with a specific pet.
 * This page fetches pet data, manages its state over time (e.g., status decay),
 * and handles all user interactions like feeding, playing, battling, training, and chatting.
 * It integrates multiple AI flows to create a dynamic and responsive experience.
 *
 * @see PetInfoCard for basic pet information display.
 * @see PetStatusCard for displaying and interacting with pet's needs.
 * @see PetChatCard for the AI-powered chat interface.
 * @see PetBattleArenaCard for the battling gameplay loop.
 * @see PetTrainingGymCard for the training gameplay loop.
 * @see PetJobsCard for the economic/job gameplay loop.
 */
'use client';

import {
  suggestTraits,
  SuggestTraitsOutput,
} from '@/ai/flows/suggest-traits-flow';
import { createNotification } from '@/ai/flows/create-notification-flow';
import { chatWithPet } from '@/ai/flows/chat-with-pet-flow';
import { createMemoryCard } from '@/ai/flows/create-memory-card-flow';
import { trainInGym, TrainInGymOutput } from '@/ai/flows/train-in-gym-flow';
import { battle, BattleOutput } from '@/ai/flows/battle-flow';
import { performJob, PerformJobOutput } from '@/ai/flows/perform-job-flow';
import { useState, useEffect, useRef, useReducer } from 'react';
import { useParams, useSearchParams, useRouter } from 'next/navigation';

import { PetInfoCard } from '@/components/critter/PetInfoCard';
import { PetStatusCard } from '@/components/critter/PetStatusCard';
import { PetInventoryCard } from '@/components/critter/PetInventoryCard';
import { PetAttributesCard } from '@/components/critter/PetAttributesCard';
import { PetPersonalityCard } from '@/components/critter/PetPersonalityCard';
import { PetEvolutionCard } from '@/components/critter/PetEvolutionCard';
import { PetHistoryCard } from '@/components/critter/PetHistoryCard';
import { PetChatCard, Message } from '@/components/critter/PetChatCard';
import { Bone, Gamepad2, Medal, Search, Home, HandSoap, Users, Store, Vote, LogOut } from 'lucide-react';
import { PetQuestsCard } from '@/components/critter/PetQuestsCard';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { PetElementalAffinityCard } from '@/components/critter/PetElementalAffinityCard';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { QuestBadgeIcon } from '@/components/icons/QuestBadgeIcon';
import { TrophyBadgeIcon } from '@/components/icons/TrophyBadgeIcon';
import { PetTrainingGymCard } from '@/components/critter/PetTrainingGymCard';
import { PetBattleArenaCard } from '@/components/critter/PetBattleArenaCard';
import { PetJobsCard } from '@/components/critter/PetJobsCard';
import { PetTransferCard } from '@/components/critter/PetTransferCard';
import { PetDayCareCard, DayCareServiceType } from '@/components/critter/PetDayCareCard';
import { useBiconomy } from '@/hooks/useBiconomy';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";


// Mock data for items - in a real app, this would be part of the user's state
const MOCK_INVENTORY = [
  { id: 'food_1', name: 'Basic Kibble', type: 'food' as const, value: 15, icon: Bone, xp: 5 },
  { id: 'toy_1', name: 'Rubber Ball', type: 'toy' as const, value: 20, icon: Gamepad2, xp: 10 },
  {
    id: 'food_2',
    name: 'Premium Battery Pack',
    type: 'food' as const,
    value: 30,
    icon: Bone,
    xp: 15,
  },
  { id: 'grooming_1', name: 'Grooming Kit', type: 'grooming' as const, value: 25, icon: HandSoap, xp: 5 },
  { id: 'social_1', name: 'Social Pass', type: 'social' as const, value: 30, icon: Users, xp: 10 },
];

const MOCK_QUESTS = [
    {
        id: 'quest_1',
        title: 'Neighborhood Watch',
        description: 'Patrol the perimeter to keep the area safe.',
        reward: { xp: 50 },
        status: 'active' as 'active' | 'completed',
        icon: Medal,
    },
    {
        id: 'quest_2',
        title: 'Drone Menace',
        description: 'A rogue drone is causing trouble. Take it down!',
        reward: { xp: 75 },
        status: 'active' as 'active' | 'completed',
        icon: Medal,
    }
]

const MOCK_JOBS = [
    {
        id: 'job_1',
        title: 'Crystal Mining',
        description: 'Mine for rare crystals in the Geothermal Vents.',
        requiredAttribute: 'strength' as const,
        baseReward: 50,
    },
    {
        id: 'job_2',
        title: 'Bioluminescent Guide',
        description: 'Guide travelers through the dark Flooded Caverns.',
        requiredAttribute: 'charisma' as const,
        baseReward: 75,
    },
    {
        id: 'job_3',
        title: 'Herbalist Assistant',
        description: 'Find and collect rare herbs in the Crystal Garden.',
        requiredAttribute: 'intelligence' as const,
        baseReward: 60,
    },
    {
        id: 'job_4',
        title: 'Network Sentry',
        description: 'Monitor network traffic for anomalies and help secure the chain.',
        requiredAttribute: 'intelligence' as const,
        baseReward: 100,
    }
];

export type JobType = typeof MOCK_JOBS[0];


// Mock data - in a real app, this would be fetched from a blockchain/database
const MOCK_PET_DATA = {
  id: '1',
  name: 'Sparky',
  species: 'RoboDog',
  owner: '0x123...abc',
  image: 'https://placehold.co/400x400.png',
  level: 5,
  xp: 65,
  ptcn: 250, // PetCoin
  attributes: {
    strength: 12,
    agility: 15,
    intelligence: 18,
    vitality: 14,
    charisma: 16,
  },
  elementalAffinity: 'Tech',
  status: {
    mood: 80, // out of 100
    hunger: 60,
    energy: 75,
    happiness: 85,
    hygiene: 70,
    social: 90,
  },
  timestamps: {
    lastFed: new Date().getTime(),
    lastPlayed: new Date().getTime(),
    lastGroomed: new Date().getTime(),
    lastSocialized: new Date().getTime(),
  },
  personalityTraits: ['Loyal', 'Curious', 'Brave', 'Aggressive', 'Sturdy'],
  interactionHistory: [
    'Played with Laser Pointer',
    'Fed Premium Battery Pack',
    'Completed the "Mailbot Mayhem" quest',
    'Won a battle against a rogue drone',
    'Patrols the perimeter every hour',
  ],
  badges: [
    { id: 'q1_badge', icon: QuestBadgeIcon, description: 'Mailbot Mayhem Quest' },
    { id: 't1_badge', icon: TrophyBadgeIcon, description: 'Drone Battle Victor' },
  ],
};

export type PetType = typeof MOCK_PET_DATA;
export type InventoryItemType = typeof MOCK_INVENTORY[0];
export type QuestType = typeof MOCK_QUESTS[0];
export type BadgeType = typeof MOCK_PET_DATA.badges[0];

const MOCK_OPPONENTS = [
    {
        id: 'opp_1',
        name: 'Rogue Drone',
        species: 'Security Bot',
        level: 3,
        attributes: { strength: 10, agility: 12, intelligence: 10, vitality: 5, charisma: 2 },
        personalityTraits: ['Aggressive'],
        reward: { xp: 25 },
        image: 'https://placehold.co/100x100.png',
        dataAiHint: 'security robot',
    },
    {
        id: 'opp_2',
        name: 'Byte',
        species: 'PixelCat',
        level: 5,
        attributes: { strength: 11, agility: 18, intelligence: 15, vitality: 12, charisma: 14 },
        personalityTraits: ['Timid'],
        reward: { xp: 50 },
        image: 'https://placehold.co/100x100.png',
        dataAiHint: 'pixel cat',
    },
    {
        id: 'opp_3',
        name: 'Goliath',
        species: 'Rock Golem',
        level: 8,
        attributes: { strength: 25, agility: 5, intelligence: 8, vitality: 20, charisma: 5 },
        personalityTraits: ['Sturdy'],
        reward: { xp: 100 },
        image: 'https://placehold.co/100x100.png',
        dataAiHint: 'rock golem',
    },
];
export type OpponentType = typeof MOCK_OPPONENTS[0];

const BATTLE_ENVIRONMENTS = [
    'Standard Arena',
    'Geothermal Vents',
    'Flooded Cavern',
    'Holographic Maze',
    'Crystal Garden',
    'Junk Scrapyard',
];

// Reducer for complex state management
type PageState = {
  isLoading: boolean;
  isRunaway: boolean;
  suggestions: SuggestTraitsOutput | null;
  messages: Message[];
  isPetTyping: boolean;
  
  isTraining: boolean;
  trainingResult: TrainInGymOutput | null;

  isBattling: boolean;
  battleResult: BattleOutput | null;
  selectedOpponent: OpponentType | null;
  battleEnvironment: string;

  isWorking: boolean;
  jobResult: PerformJobOutput | null;
  selectedJob: JobType | null;

  isTransferred: boolean;
  isBoarded: boolean;
}

type PageAction = 
  | { type: 'SET_LOADING', payload: boolean }
  | { type: 'SET_RUNAWAY', payload: boolean }
  | { type: 'SET_SUGGESTIONS', payload: SuggestTraitsOutput | null }
  | { type: 'ADD_MESSAGE', payload: Message }
  | { type: 'SET_PET_TYPING', payload: boolean }
  | { type: 'START_TRAINING' }
  | { type: 'SET_TRAINING_RESULT', payload: TrainInGymOutput }
  | { type: 'FINISH_TRAINING' }
  | { type: 'START_BATTLE', payload: { opponent: OpponentType, environment: string } }
  | { type: 'SET_BATTLE_RESULT', payload: BattleOutput }
  | { type: 'FINISH_BATTLE' }
  | { type: 'SELECT_JOB', payload: JobType | null }
  | { type: 'START_JOB' }
  | { type: 'SET_JOB_RESULT', payload: PerformJobOutput }
  | { type: 'FINISH_JOB' }
  | { type: 'TRANSFER_PET' }
  | { type: 'SET_BOARDED', payload: boolean }

const initialState: PageState = {
  isLoading: false,
  isRunaway: false,
  suggestions: null,
  messages: [],
  isPetTyping: false,
  isTraining: false,
  trainingResult: null,
  isBattling: false,
  battleResult: null,
  selectedOpponent: null,
  battleEnvironment: '',
  isWorking: false,
  jobResult: null,
  selectedJob: null,
  isTransferred: false,
  isBoarded: false,
};

function pageReducer(state: PageState, action: PageAction): PageState {
    switch (action.type) {
        case 'SET_LOADING': return { ...state, isLoading: action.payload };
        case 'SET_RUNAWAY': return { ...state, isRunaway: action.payload };
        case 'SET_SUGGESTIONS': return { ...state, suggestions: action.payload };
        case 'ADD_MESSAGE': return { ...state, messages: [...state.messages, action.payload] };
        case 'SET_PET_TYPING': return { ...state, isPetTyping: action.payload };
        case 'START_TRAINING': return { ...state, isTraining: true, trainingResult: null };
        case 'SET_TRAINING_RESULT': return { ...state, trainingResult: action.payload, isTraining: false };
        case 'FINISH_TRAINING': return { ...state, trainingResult: null };
        case 'START_BATTLE': return { ...state, isBattling: true, battleResult: null, selectedOpponent: action.payload.opponent, battleEnvironment: action.payload.environment };
        case 'SET_BATTLE_RESULT': return { ...state, battleResult: action.payload };
        case 'FINISH_BATTLE': return { ...state, battleResult: null, isBattling: false, selectedOpponent: null, battleEnvironment: '' };
        case 'SELECT_JOB': return { ...state, selectedJob: action.payload };
        case 'START_JOB': return { ...state, isWorking: true, jobResult: null };
        case 'SET_JOB_RESULT': return { ...state, jobResult: action.payload, isWorking: false };
        case 'FINISH_JOB': return { ...state, jobResult: null, selectedJob: null };
        case 'TRANSFER_PET': return { ...state, isTransferred: true };
        case 'SET_BOARDED': return { ...state, isBoarded: action.payload };
        default: return state;
    }
}


export default function PetProfilePage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();

  const id = params.id as string;
  const { toast } = useToast();
  const { logout, isLoggedIn, userInfo, address } = useBiconomy();
  
  const getInitialPetData = () => {
    if (id === '1') {
      return { ...MOCK_PET_DATA, owner: address || '0x...'};
    }
    
    // For any other ID, we assume it's a newly created pet
    const name = searchParams.get('name') || 'New Critter';
    const species = searchParams.get('species') || 'AI Pet';
    const element = searchParams.get('element') || 'Nature';
    
    let image = `https://placehold.co/400x400.png`;
    if (typeof window !== 'undefined') {
        const storedImage = sessionStorage.getItem(`petImage_${id}`);
        if (storedImage) {
            image = storedImage;
            sessionStorage.removeItem(`petImage_${id}`); // Clean up after use
        }
    }

    return {
      ...MOCK_PET_DATA,
      id: id,
      name,
      species,
      owner: address || '0x...',
      elementalAffinity: element,
      level: 1,
      xp: 0,
      ptcn: 100,
      attributes: { // Give new pets some random stats
        strength: Math.floor(Math.random() * 5) + 1,
        agility: Math.floor(Math.random() * 5) + 1,
        intelligence: Math.floor(Math.random() * 5) + 1,
        vitality: Math.floor(Math.random() * 5) + 1,
        charisma: Math.floor(Math.random() * 5) + 1,
      },
      status: { mood: 100, hunger: 100, energy: 100, happiness: 100, hygiene: 100, social: 100 },
      timestamps: { 
        lastFed: new Date().getTime(), 
        lastPlayed: new Date().getTime(),
        lastGroomed: new Date().getTime(),
        lastSocialized: new Date().getTime(),
      },
      personalityTraits: ['Curious'],
      interactionHistory: [`${name} the ${species} was just minted!`],
      image: image,
      badges: [],
    };
  }

  const [pet, setPet] = useState<PetType | null>(null);
  const [inventory, setInventory] = useState(MOCK_INVENTORY);
  const [quests, setQuests] = useState(MOCK_QUESTS);
  const notificationCooldown = useRef(false);

  const [state, dispatch] = useReducer(pageReducer, initialState);

  useEffect(() => {
    setPet(getInitialPetData());
  }, [id, searchParams, address]);


  useEffect(() => {
    if (!pet || state.isRunaway) return;

    const interval = setInterval(() => {
      const now = new Date().getTime();
      
      const thirtyDaysInMs = 30 * 24 * 60 * 60 * 1000;
      if (now - pet.timestamps.lastPlayed > thirtyDaysInMs) {
          dispatch({ type: 'SET_RUNAWAY', payload: true });
          setQuests((prevQuests) => {
            const runawayQuestExists = prevQuests.some(
              (q) => q.id === 'quest_runaway'
            );
            if (runawayQuestExists) return prevQuests;
            return [
              ...prevQuests,
              {
                id: 'quest_runaway',
                title: 'Find Your Pet!',
                description: `${pet.name} has run away due to neglect! Find them before it's too late.`,
                reward: { xp: 500 },
                status: 'active',
                icon: Search,
              },
            ];
          });
          toast({
            variant: 'destructive',
            title: `Oh no! ${pet.name} has run away!`,
            description:
              'Your pet felt neglected and has left. Complete the new quest to find them!',
          });
        return; // Stop further processing if pet has run away
      }

      setPet((prevPet) => {
        if (!prevPet) return null;
        
        const timeSinceFed = now - prevPet.timestamps.lastFed;
        const timeSincePlayed = now - prevPet.timestamps.lastPlayed;
        const timeSinceGroomed = now - prevPet.timestamps.lastGroomed;
        const timeSinceSocialized = now - prevPet.timestamps.lastSocialized;

        const hungerDecay = timeSinceFed * (1 / (60 * 60 * 1000)); // 1/hr
        const energyDecay = timeSincePlayed * (1 / (2 * 60 * 60 * 1000)); // 1/2hr
        const happinessDecay = timeSincePlayed * (1 / (3 * 60 * 60 * 1000)); // 1/3hr
        const hygieneDecay = timeSinceGroomed * (1 / (8 * 60 * 60 * 1000)); // 1/8hr
        const socialDecay = timeSinceSocialized * (1 / (6 * 60 * 60 * 1000)); // 1/6hr

        const newHunger = Math.max(0, prevPet.status.hunger - hungerDecay);
        const newEnergy = Math.max(0, prevPet.status.energy - energyDecay);
        const newHappiness = Math.max(
          0,
          prevPet.status.happiness - happinessDecay
        );
        const newHygiene = Math.max(0, prevPet.status.hygiene - hygieneDecay);
        const newSocial = Math.max(0, prevPet.status.social - socialDecay);

        let moodDecay = 0;
        if (newHunger < 25) moodDecay += 1;
        if (newEnergy < 25) moodDecay += 1;
        if (newHappiness < 25) moodDecay += 1;
        if (newHygiene < 25) moodDecay += 0.5;
        if (newSocial < 25) moodDecay += 0.5;

        const newMood = Math.max(0, prevPet.status.mood - moodDecay);

        const newStatus = {
          hunger: newHunger,
          energy: newEnergy,
          happiness: newHappiness,
          hygiene: newHygiene,
          social: newSocial,
          mood: newMood,
        };

        // Check for notification trigger
        if (
          !notificationCooldown.current &&
          (newStatus.hunger < 30 ||
            newStatus.energy < 40 ||
            newStatus.mood < 50)
        ) {
          notificationCooldown.current = true;
          createNotification({
            name: prevPet.name,
            species: prevPet.species,
            status: {
              mood: newStatus.mood,
              hunger: newStatus.hunger,
              energy: newStatus.energy,
            },
            personalityTraits: prevPet.personalityTraits,
            interactionHistory: prevPet.interactionHistory.slice(0, 5),
          })
            .then((notification) => {
              toast({
                title: notification.title,
                description: notification.message,
              });
            })
            .catch((error) => {
              console.error('Failed to get notification:', error);
            });

          // Set cooldown for 1 minute
          setTimeout(() => {
            notificationCooldown.current = false;
          }, 60000);
        }

        return { ...prevPet, status: newStatus };
      });
    }, 5000); // Update every 5 seconds

    return () => clearInterval(interval);
  }, [pet, state.isRunaway, toast]);

  const handleInteraction = (item: InventoryItemType) => {
    if (!pet) return;

    // This check is now more for robustness, as the button should be disabled if no item exists.
    if (!item) {
        toast({
            variant: 'destructive',
            title: 'No item available!',
            description: `You don't have an item of this type to use.`,
        });
        return;
    }

    let newStatus = { ...pet.status };
    let newHistory = [...pet.interactionHistory];
    let newXp = pet.xp + item.xp;
    let newLevel = pet.level;
    let newTimestamps = { ...pet.timestamps };
    
    while (newXp >= 100) {
        newLevel += 1;
        newXp -= 100;
        newHistory.unshift(`Leveled up to level ${newLevel}!`);
    }

    switch (item.type) {
        case 'food':
            newStatus.hunger = Math.min(100, pet.status.hunger + item.value);
            newTimestamps.lastFed = new Date().getTime();
            newHistory.unshift(`Fed ${item.name}`);
            break;
        case 'toy':
            newStatus.happiness = Math.min(100, pet.status.happiness + item.value);
            newStatus.energy = Math.max(0, pet.status.energy - 10); // Playing costs a little energy
            newTimestamps.lastPlayed = new Date().getTime();
            newHistory.unshift(`Played with ${item.name}`);
            break;
        case 'grooming':
            newStatus.hygiene = Math.min(100, pet.status.hygiene + item.value);
            newTimestamps.lastGroomed = new Date().getTime();
            newHistory.unshift(`Groomed with ${item.name}`);
            break;
        case 'social':
            newStatus.social = Math.min(100, pet.status.social + item.value);
            newTimestamps.lastSocialized = new Date().getTime();
            newHistory.unshift(`Used ${item.name} to socialize`);
            break;
    }

    // Improve mood with positive interactions
    newStatus.mood = Math.min(100, newStatus.mood + 5);

    setPet({
      ...pet,
      status: newStatus,
      interactionHistory: newHistory,
      xp: newXp,
      level: newLevel,
      timestamps: newTimestamps,
    });

    // Remove one instance of the used item from inventory
    setInventory(prevInventory => {
        const itemIndex = prevInventory.findIndex(i => i.id === item.id);
        if (itemIndex > -1) {
            const newInventory = [...prevInventory];
            newInventory.splice(itemIndex, 1);
            return newInventory;
        }
        return prevInventory;
    });
  };
  
  const handleCompleteQuest = (questId: string) => {
    if (!pet) return;
    const quest = quests.find((q) => q.id === questId);
    if (!quest || quest.status !== 'active') return;

    if (quest.id === 'quest_runaway') {
        dispatch({ type: 'SET_RUNAWAY', payload: false });
        setPet(prevPet => ({
            ...prevPet!,
            timestamps: {
                ...prevPet!.timestamps,
                lastPlayed: new Date().getTime(),
            },
            status: {
                ...prevPet!.status,
                mood: 50,
                hunger: 50,
                energy: 50,
                happiness: 50,
                hygiene: 50,
                social: 50,
            },
            interactionHistory: [`Found ${pet.name} and brought them home!`, ...prevPet!.interactionHistory]
        }));
        toast({
            title: `Welcome Home, ${pet.name}!`,
            description: 'You found your pet! They seem happy to be back. Take good care of them!',
        });
    }

    let newXp = pet.xp + quest.reward.xp;
    let newLevel = pet.level;
    let newHistory = [...pet.interactionHistory];
    let newBadges = [...pet.badges];

    newHistory.unshift(`Completed quest: "${quest.title}" and earned ${quest.reward.xp} XP!`);
    
    // Add a badge for completing a quest
    const badgeId = `quest_${quest.id}_badge`;
    if (!newBadges.some(b => b.id === badgeId)) {
        newBadges.push({ id: badgeId, icon: QuestBadgeIcon, description: `Completed: ${quest.title}` });
    }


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
        badges: newBadges,
    });

    setQuests(quests.map(q => q.id === questId ? {...q, status: 'completed'} : q));
  }

  const handleGetSuggestions = async () => {
    if (!pet) return;
    dispatch({ type: 'SET_LOADING', payload: true });
    dispatch({ type: 'SET_SUGGESTIONS', payload: null });
    try {
      // Simulate categorizing history for the AI
      const battleHistory = pet.interactionHistory.filter(h => h.toLowerCase().includes('battle') || h.toLowerCase().includes('defeated'));
      const questHistory = pet.interactionHistory.filter(h => h.toLowerCase().includes('quest'));
      const generalHistory = pet.interactionHistory.filter(h => !battleHistory.includes(h) && !questHistory.includes(h));

      const result = await suggestTraits({
        species: pet.species,
        currentTraits: pet.personalityTraits,
        interactionHistory: generalHistory.slice(0, 10), // Send recent history
        battleHistory: battleHistory.slice(0, 10),
        questHistory: questHistory.slice(0, 10),
      });
      dispatch({ type: 'SET_SUGGESTIONS', payload: result });
    } catch (error) {
      console.error('Error getting trait suggestions:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Could not get AI suggestions. Please try again.',
      });
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const handleAcceptTrait = (trait: string) => {
    if (!pet) return;
    const suggestion = state.suggestions?.suggestedTraits.find(s => s.trait === trait);
    if (!suggestion) return;

    if (!pet.personalityTraits.includes(trait)) {
      const newHistory = [
          `Learned the '${trait}' trait.`,
          ...pet.interactionHistory,
        ];

      setPet({
        ...pet,
        personalityTraits: [...pet.personalityTraits, trait],
        interactionHistory: newHistory,
      });

      // Create a memory card for this event
      const memoryEvent = `The pet ${pet.name} learned the trait '${trait}'. The reason given was: '${suggestion.reasoning}'. This happened after the following recent events: ${pet.interactionHistory.slice(0,3).join(', ')}.`;

      createMemoryCard({ eventDescription: memoryEvent }).then(card => {
        console.log("New Memory Card Created:", card);
        // In a real app, you would save this card to a database associated with the user/pet
        toast({
            title: "New Memory Created!",
            description: `You can now be quizzed on how ${pet.name} learned the '${trait}' trait.`
        });
      }).catch(err => {
        console.error("Failed to create memory card:", err);
      });

      dispatch({ type: 'SET_SUGGESTIONS', payload: null });
    }
  };
  
  const handleSendMessage = async (messageContent: string) => {
    if (!pet) return;

    const userMessage: Message = { role: 'user', content: messageContent };
    dispatch({ type: 'ADD_MESSAGE', payload: userMessage });
    dispatch({ type: 'SET_PET_TYPING', payload: true });

    try {
      const result = await chatWithPet({
        name: pet.name,
        species: pet.species,
        level: pet.level,
        personalityTraits: pet.personalityTraits,
        userMessage: messageContent,
        chatHistory: [...state.messages, userMessage].slice(-6).map(m => ({role: m.role as 'user' | 'model', content: m.content})), // send last 3 turns
      });

      const petMessage: Message = { role: 'model', content: result.response };
      dispatch({ type: 'ADD_MESSAGE', payload: petMessage });

      setPet(prevPet => {
        if (!prevPet) return null;
        const newHistory = [
            `Chat with owner: User said "${messageContent}", Pet replied "${result.response}"`,
            ...prevPet.interactionHistory
        ];
        return {
            ...prevPet,
            interactionHistory: newHistory,
        }
      });

    } catch (error) {
      console.error('Error chatting with pet:', error);
      toast({
        variant: 'destructive',
        title: 'Chat Error',
        description: 'Could not get a response from your pet.',
      });
       const petMessage: Message = { role: 'model', content: "..." };
       dispatch({ type: 'ADD_MESSAGE', payload: petMessage });
    } finally {
      dispatch({ type: 'SET_PET_TYPING', payload: false });
    }
  };

  const handleStartTraining = async () => {
    if (!pet) return;
    dispatch({ type: 'START_TRAINING' });
    try {
        const result = await trainInGym({
            name: pet.name,
            species: pet.species,
            level: pet.level,
            attributes: pet.attributes
        });

        dispatch({ type: 'SET_TRAINING_RESULT', payload: result });
        
        setPet(prev => {
            if (!prev) return null;
            
            let newXp = prev.xp + result.xpEarned;
            let newLevel = prev.level;
            const history = [...prev.interactionHistory];

            history.unshift(`Completed training: ${result.trainingLog} (+${result.xpEarned} XP)`);

            while (newXp >= 100) {
                newLevel += 1;
                newXp -= 100;
                history.unshift(`Leveled up to level ${newLevel}!`);
            }
            
            return { 
                ...prev, 
                xp: newXp,
                level: newLevel,
                interactionHistory: history
            };
        });

    } catch (error) {
        console.error('Error in training:', error);
        toast({
            variant: 'destructive',
            title: 'Training Error',
            description: 'Could not complete the training session. Please try again.',
        });
        dispatch({ type: 'FINISH_TRAINING' });
    }
  };

  const handleFinishTraining = () => {
    dispatch({ type: 'FINISH_TRAINING' }); // Reset training state
    toast({
        title: "Training Complete!",
        description: `${pet?.name} feels stronger and more experienced.`
    });
  }

  const handleStartBattle = async (opponent: OpponentType) => {
    if (!pet || !opponent) return;

    // Select a random environment for the battle
    const env = BATTLE_ENVIRONMENTS[Math.floor(Math.random() * BATTLE_ENVIRONMENTS.length)];
    dispatch({ type: 'START_BATTLE', payload: { opponent, environment: env } });
    
    try {
        const result = await battle({
            player: {
                name: pet.name,
                species: pet.species,
                level: pet.level,
                attributes: pet.attributes,
                personalityTraits: pet.personalityTraits,
            },
            opponent: {
                name: opponent.name,
                species: opponent.species,
                level: opponent.level,
                attributes: opponent.attributes,
                personalityTraits: opponent.personalityTraits,
            },
            environment: env,
        });
        dispatch({ type: 'SET_BATTLE_RESULT', payload: result });
    } catch(error) {
        console.error('Error in battle:', error);
        toast({
            variant: 'destructive',
            title: 'Battle Error',
            description: 'Could not complete the battle. Please try again.',
        });
        dispatch({ type: 'FINISH_BATTLE' });
    }
  }

  const handleFinishBattle = () => {
    if (!pet || !state.battleResult || !state.selectedOpponent) return;

    if (state.battleResult.winner === 'player') {
        let newXp = pet.xp + state.selectedOpponent.reward.xp;
        let newLevel = pet.level;
        let newHistory = [...pet.interactionHistory];
        let newBadges = [...pet.badges];

        newHistory.unshift(`Defeated ${state.selectedOpponent.name} in battle and earned ${state.selectedOpponent.reward.xp} XP!`);

        // Add a badge for winning a battle
        const badgeId = `battle_${state.selectedOpponent.id}_badge`;
        if (!newBadges.some(b => b.id === badgeId)) {
            newBadges.push({ id: badgeId, icon: TrophyBadgeIcon, description: `Victor against ${state.selectedOpponent.name}` });
        }


        while (newXp >= 100) {
            newLevel += 1;
            newXp -= 100;
            newHistory.unshift(`Leveled up to level ${newLevel}!`);
        }
        
        setPet({ ...pet, xp: newXp, level: newLevel, interactionHistory: newHistory, badges: newBadges });
        toast({
            title: "Victory!",
            description: `You defeated ${state.selectedOpponent.name} and earned ${state.selectedOpponent.reward.xp} PTCN.`
        });
    } else {
         setPet(prev => ({...prev!, interactionHistory: [`Was defeated by ${state.selectedOpponent.name} in battle.`, ...prev!.interactionHistory]}));
         toast({
            variant: 'destructive',
            title: "Defeat",
            description: `You were defeated by ${state.selectedOpponent.name}. Better luck next time!`
        });
    }

    dispatch({ type: 'FINISH_BATTLE' });
  }

  const handleStartJob = async () => {
    if (!pet || !state.selectedJob) return;
    dispatch({ type: 'START_JOB' });

    try {
        const result = await performJob({
            name: pet.name,
            species: pet.species,
            attributes: pet.attributes,
            personalityTraits: pet.personalityTraits,
            job: state.selectedJob,
        });

        dispatch({ type: 'SET_JOB_RESULT', payload: result });

        setPet(prev => {
            if (!prev) return null;
            
            const newPTCN = prev.ptcn + result.bitsEarned;
            let newXp = prev.xp + result.xpEarned;
            let newLevel = prev.level;
            
            const history = [...prev.interactionHistory];
            history.unshift(`Completed job '${state.selectedJob?.title}', earning ${result.bitsEarned} PTCN and ${result.xpEarned} XP. Log: ${result.jobLog}`);

            while (newXp >= 100) {
                newLevel += 1;
                newXp -= 100;
                history.unshift(`Leveled up to level ${newLevel}!`);
            }

            return {
                ...prev,
                ptcn: newPTCN,
                xp: newXp,
                level: newLevel,
                interactionHistory: history,
            };
        });

    } catch (error) {
        console.error("Error performing job:", error);
        toast({ variant: 'destructive', title: 'Job Error', description: 'Could not complete the job.' });
        dispatch({ type: 'FINISH_JOB' });
    }
  };

  const handleFinishJob = () => {
    dispatch({ type: 'FINISH_JOB' });
    toast({ title: 'Job Complete!', description: `${pet?.name} has returned from work.` });
  };
  
  const handleTransfer = (recipientAddress: string) => {
    if (!pet) return;
    if (!recipientAddress) {
        toast({ variant: 'destructive', title: 'Transfer Error', description: 'Recipient address cannot be empty.' });
        return;
    }
    // In a real app, this would call an extrinsic. Here we simulate it.
    console.log(`Simulating transfer of ${pet.name} to ${recipientAddress}`);
    setPet(prev => ({...prev!, interactionHistory: [`Transferred to a new owner at ${recipientAddress}.`, ...prev!.interactionHistory]}));
    dispatch({ type: 'TRANSFER_PET' });
    toast({ title: 'Transfer Initiated!', description: `${pet.name} is on their way to a new home.` });
  }

  const handleEnrollInDayCare = (service: DayCareServiceType) => {
    if (!pet) return;
    // Simulate enrollment
    dispatch({ type: 'SET_BOARDED', payload: true });
    setPet(prev => ({
        ...prev!,
        interactionHistory: [`Enrolled in ${service.name} Day Care.`, ...prev!.interactionHistory]
    }));
    toast({ title: 'Day Care Enrollment', description: `${pet.name} has been checked into ${service.name}.` });
  };

  const handleRetrieveFromDayCare = () => {
    if (!pet) return;
    // Simulate retrieval
    dispatch({ type: 'SET_BOARDED', payload: false });
    setPet(prev => ({
        ...prev!,
        interactionHistory: [`Retrieved from Day Care.`, ...prev!.interactionHistory]
    }));
    toast({ title: 'Welcome Back!', description: `${pet.name} has been retrieved from the Day Care.` });
  }

  if (!pet) {
    // Loading state or placeholder
    return (
        <main className="container mx-auto p-4 md:p-8 lg:p-12 flex justify-center items-center">
            <p>Loading pet...</p>
        </main>
    )
  }

  if (state.isRunaway) {
    return (
        <main className="container mx-auto p-4 md:p-8 lg:p-12">
            <Card className="w-full max-w-2xl mx-auto text-center">
                <CardHeader>
                    <CardTitle>
                        {pet.name} Has Run Away!
                    </CardTitle>
                    <CardDescription>
                        After 30 days of neglect, your pet has left to find a new home.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <p className="text-muted-foreground mb-6">
                        There is still a chance to find them. Complete the quest below to bring {pet.name} home.
                    </p>
                    <PetQuestsCard quests={quests.filter(q => q.id === 'quest_runaway')} onCompleteQuest={handleCompleteQuest} />
                </CardContent>
            </Card>
        </main>
    )
  }

  return (
    <main className="container mx-auto p-4 md:p-8 lg:p-12">
      <header className="mb-6 flex justify-between items-center gap-4">
        <div className="flex gap-4">
            <Button asChild variant="outline">
                <Link href="/shop">
                    <Store className="mr-2" />
                    My Shop
                </Link>
            </Button>
            <Button asChild variant="outline">
                <Link href="/governance">
                    <Vote className="mr-2" />
                    Governance
                </Link>
            </Button>
            <Button asChild variant="outline">
            <Link href="/">
                <Home className="mr-2" />
                Back to Home
            </Link>
            </Button>
        </div>
         {isLoggedIn && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="flex items-center gap-2">
                   <Avatar className="h-6 w-6">
                        <AvatarImage src={userInfo?.avatar} />
                        <AvatarFallback>{userInfo?.name?.charAt(0) ?? 'U'}</AvatarFallback>
                    </Avatar>
                  {userInfo?.name}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>My Account</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="flex flex-col items-start gap-1">
                    <span className="text-xs text-muted-foreground">Address</span>
                    <span className="text-xs font-mono">{address}</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={logout}>
                  <LogOut className="mr-2" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
      </header>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 space-y-6">
          <PetInfoCard pet={pet} />
          <PetStatusCard status={pet.status} onInteract={handleInteraction} inventory={inventory}/>
          <PetInventoryCard inventory={inventory} />
          <PetTransferCard onTransfer={handleTransfer} isTransferred={state.isTransferred} />
        </div>
        <div className="lg:col-span-2 space-y-6">
          <PetChatCard
            petName={pet.name}
            messages={state.messages}
            isTyping={state.isPetTyping}
            onSendMessage={handleSendMessage}
            />
          <PetDayCareCard
            pet={pet}
            isBoarded={state.isBoarded}
            onEnroll={handleEnrollInDayCare}
            onRetrieve={handleRetrieveFromDayCare}
            />
          <PetJobsCard
            jobs={MOCK_JOBS}
            selectedJob={state.selectedJob}
            onSelectJob={(job) => dispatch({ type: 'SELECT_JOB', payload: job })}
            isWorking={state.isWorking}
            jobResult={state.jobResult}
            onStartJob={handleStartJob}
            onFinishJob={handleFinishJob}
            />
          <PetTrainingGymCard
            isTraining={state.isTraining}
            trainingResult={state.trainingResult}
            onStartTraining={handleStartTraining}
            onFinishTraining={handleFinishTraining}
            />
          <PetBattleArenaCard 
            opponents={MOCK_OPPONENTS}
            selectedOpponent={state.selectedOpponent}
            onSelectOpponent={(opp) => handleStartBattle(opp!)}
            isBattling={state.isBattling}
            battleResult={state.battleResult}
            onFinishBattle={handleFinishBattle}
            battleEnvironment={state.battleEnvironment}
            />
          <PetAttributesCard attributes={pet.attributes} />
          <PetElementalAffinityCard elementalAffinity={pet.elementalAffinity} />
          <PetPersonalityCard traits={pet.personalityTraits} />
          <PetQuestsCard quests={quests} onCompleteQuest={handleCompleteQuest}/>
          <PetEvolutionCard
            isLoading={state.isLoading}
            suggestions={state.suggestions}
            onGetSuggestions={handleGetSuggestions}
            onAcceptTrait={handleAcceptTrait}
            pet={pet}
          />
          <PetHistoryCard history={pet.interactionHistory} />
        </div>
      </div>
    </main>
  );
}
