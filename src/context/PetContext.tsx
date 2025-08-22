
'use client';
import {
  createContext,
  useContext,
  useReducer,
  useEffect,
  useCallback,
  useRef,
  ReactNode,
  useState,
} from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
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
import { createDayCareReport } from '@/ai/flows/create-day-care-report-flow';
import { Message } from '@/components/critter/PetChatCard';
import { Search } from 'lucide-react';
import { QuestBadgeIcon } from '@/components/icons/QuestBadgeIcon';
import { TrophyBadgeIcon } from '@/components/icons/TrophyBadgeIcon';
import { QuestIcon } from '@/components/icons/QuestIcon';
import { DayCareServiceType as DayCareServiceTypeImport } from '@/components/critter/PetDayCareCard';
import { DayCareIcon } from '@/components/icons/DayCareIcon';

// DATA DEFINITIONS (Types and Mock Data)

const MOCK_INVENTORY = [
  { id: 'food_1', name: 'Basic Kibble', type: 'food' as const, value: 15, image: 'https://storage.googleapis.com/genkit-assets/critter-forge/item-kibble.png', xp: 5 },
  { id: 'toy_1', name: 'Rubber Ball', type: 'toy' as const, value: 20, image: 'https://storage.googleapis.com/genkit-assets/critter-forge/item-ball.png', xp: 10 },
  { id: 'food_2', name: 'Premium Battery Pack', type: 'food' as const, value: 30, image: 'https://storage.googleapis.com/genkit-assets/critter-forge/item-battery.png', xp: 15 },
  { id: 'grooming_1', name: 'Grooming Kit', type: 'grooming' as const, value: 25, image: 'https://storage.googleapis.com/genkit-assets/critter-forge/item-grooming-kit.png', xp: 5 },
  { id: 'social_1', name: 'Social Pass', type: 'social' as const, value: 30, image: 'https://storage.googleapis.com/genkit-assets/critter-forge/item-social-pass.png', xp: 10 },
];
export type DayCareServiceType = DayCareServiceTypeImport;

const MOCK_QUESTS = [
    { id: 'quest_1', title: 'Neighborhood Watch', description: 'Patrol the perimeter to keep the area safe.', reward: { xp: 50 }, status: 'active' as 'active' | 'completed', icon: QuestIcon, },
    { id: 'quest_2', title: 'Drone Menace', description: 'A rogue drone is causing trouble. Take it down!', reward: { xp: 75 }, status: 'active' as 'active' | 'completed', icon: QuestIcon, }
];

const MOCK_JOBS = [
    { id: 'job_1', title: 'Crystal Mining', description: 'Mine for rare crystals in the Geothermal Vents.', requiredAttribute: 'strength' as const, baseReward: 50, requiredLevel: 1 },
    { id: 'job_2', title: 'Bioluminescent Guide', description: 'Guide travelers through the dark Flooded Caverns.', requiredAttribute: 'charisma' as const, baseReward: 75, requiredLevel: 3 },
    { id: 'job_3', title: 'Herbalist Assistant', description: 'Find and collect rare herbs in the Crystal Garden.', requiredAttribute: 'intelligence' as const, baseReward: 60, requiredLevel: 5 },
    { id: 'job_4', title: 'Network Sentry', description: 'Monitor network traffic for anomalies and help secure the chain.', requiredAttribute: 'intelligence' as const, baseReward: 100, requiredLevel: 8 },
];

const MOCK_PET_DATA = {
  id: '1', name: 'Sparky', species: 'RoboDog', owner: '0x123...abc', image: 'https://storage.googleapis.com/genkit-assets/critter-forge/sparky_v3_unbg.png', level: 5, xp: 65, ptcn: 250,
  attributes: { strength: 12, agility: 15, intelligence: 18, vitality: 14, charisma: 16 },
  elementalAffinity: 'Tech',
  status: { mood: 80, hunger: 60, energy: 75, happiness: 85, hygiene: 70, social: 90 },
  timestamps: { lastFed: new Date().getTime(), lastPlayed: new Date().getTime(), lastGroomed: new Date().getTime(), lastSocialized: new Date().getTime() },
  personalityTraits: ['Loyal', 'Curious', 'Brave', 'Aggressive', 'Sturdy'],
  interactionHistory: ['Played with Laser Pointer', 'Fed Premium Battery Pack', 'Completed the "Mailbot Mayhem" quest', 'Won a battle against a rogue drone', 'Patrols the perimeter every hour'],
  badges: [{ id: 'q1_badge', icon: QuestBadgeIcon, description: 'Mailbot Mayhem Quest' }, { id: 't1_badge', icon: TrophyBadgeIcon, description: 'Drone Battle Victor' }],
};

export type BadgeType = { id: string; icon: React.ElementType; description: string; };
export type PetType = Omit<typeof MOCK_PET_DATA, 'badges'> & { badges: BadgeType[] };
export type InventoryItemType = typeof MOCK_INVENTORY[0];
export type QuestType = typeof MOCK_QUESTS[0];
export type JobType = typeof MOCK_JOBS[0];

const MOCK_OPPONENTS = [
    { id: 'opp_1', name: 'Rogue Drone', species: 'Security Bot', level: 3, attributes: { strength: 10, agility: 12, intelligence: 10, vitality: 5, charisma: 2 }, personalityTraits: ['Aggressive'], reward: { xp: 25 }, image: 'https://storage.googleapis.com/genkit-assets/critter-forge/final_drone.png', dataAiHint: 'security robot' },
    { id: 'opp_2', name: 'Byte', species: 'PixelCat', level: 5, attributes: { strength: 11, agility: 18, intelligence: 15, vitality: 12, charisma: 14 }, personalityTraits: ['Timid'], reward: { xp: 50 }, image: 'https://storage.googleapis.com/genkit-assets/critter-forge/final_byte.png', dataAiHint: 'pixel cat' },
    { id: 'opp_3', name: 'Goliath', species: 'Rock Golem', level: 8, attributes: { strength: 25, agility: 5, intelligence: 8, vitality: 20, charisma: 5 }, personalityTraits: ['Sturdy'], reward: { xp: 100 }, image: 'https://storage.googleapis.com/genkit-assets/critter-forge/final_goliath.png', dataAiHint: 'rock golem' },
];
export type OpponentType = typeof MOCK_OPPONENTS[0];

const BATTLE_ENVIRONMENTS = ['Standard Arena', 'Geothermal Vents', 'Flooded Cavern', 'Holographic Maze', 'Crystal Garden', 'Junk Scrapyard'];

// STATE MANAGEMENT (Reducer and Initial State)

type PetPageState = {
  isLoading: boolean;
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
  isForSale: boolean;
  isBoarded: boolean;
  boardedIn: DayCareServiceType | null;
};

type PetDataState = {
    pet: PetType | null;
    inventory: InventoryItemType[];
    quests: QuestType[];
}

type AppState = PetPageState & PetDataState;

type PetAction =
  | { type: 'INITIALIZE_PET'; payload: PetDataState }
  | { type: 'SET_PET'; payload: PetType }
  | { type: 'SET_INVENTORY'; payload: InventoryItemType[] }
  | { type: 'SET_QUESTS'; payload: QuestType[] }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_SUGGESTIONS'; payload: SuggestTraitsOutput | null }
  | { type: 'ADD_MESSAGE'; payload: Message }
  | { type: 'SET_PET_TYPING'; payload: boolean }
  | { type: 'START_TRAINING' }
  | { type: 'SET_TRAINING_RESULT'; payload: TrainInGymOutput }
  | { type: 'FINISH_TRAINING' }
  | { type: 'START_BATTLE'; payload: { opponent: OpponentType; environment: string } }
  | { type: 'SET_BATTLE_RESULT'; payload: BattleOutput }
  | { type: 'FINISH_BATTLE' }
  | { type: 'SELECT_JOB'; payload: JobType | null }
  | { type: 'START_JOB' }
  | { type: 'SET_JOB_RESULT'; payload: PerformJobOutput }
  | { type: 'FINISH_JOB' }
  | { type: 'TRANSFER_PET' }
  | { type: 'LIST_FOR_SALE' }
  | { type: 'SET_BOARDED'; payload: { isBoarded: boolean; service: DayCareServiceType | null } }
  | { type: 'SET_STATUS'; payload: PetType['status'] };

const initialState: AppState = {
  pet: null,
  inventory: [],
  quests: [],
  isLoading: true,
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
  isForSale: false,
  isBoarded: false,
  boardedIn: null,
};

const petReducer = (state: AppState, action: PetAction): AppState => {
  switch (action.type) {
    case 'INITIALIZE_PET': return { ...state, ...action.payload, isLoading: false };
    case 'SET_PET': return { ...state, pet: action.payload };
    case 'SET_INVENTORY': return { ...state, inventory: action.payload };
    case 'SET_QUESTS': return { ...state, quests: action.payload };
    case 'SET_LOADING': return { ...state, isLoading: action.payload };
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
    case 'LIST_FOR_SALE': return { ...state, isForSale: true };
    case 'SET_BOARDED': return { ...state, isBoarded: action.payload.isBoarded, boardedIn: action.payload.service };
    case 'SET_STATUS': return state.pet ? { ...state, pet: { ...state.pet, status: action.payload } } : state;
    default: return state;
  }
};

// CONTEXT PROVIDER

interface PetContextType {
  pet: PetType | null;
  inventory: InventoryItemType[];
  quests: QuestType[];
  state: PetPageState;
  opponents: OpponentType[];
  battleEnvironments: string[];
  jobs: JobType[];
  isRunaway: boolean;
  dispatch: React.Dispatch<PetAction>;
  handleInteraction: (item: InventoryItemType) => void;
  handleGetSuggestions: () => void;
  handleAcceptTrait: (trait: string) => void;
  handleSendMessage: (messageContent: string) => void;
  handleStartTraining: () => void;
  handleFinishTraining: () => void;
  handleStartBattle: (opponent: OpponentType) => void;
  handleFinishBattle: () => void;
  handleSelectJob: (job: JobType | null) => void;
  handleStartJob: () => void;
  handleFinishJob: () => void;
  handleTransfer: (recipientAddress: string) => void;
  handleListForSale: (price: number) => void;
  handleEnrollInDayCare: (service: DayCareServiceType) => void;
  handleRetrieveFromDayCare: () => void;
  handleCompleteQuest: (questId: string) => void;
}

const PetContext = createContext<PetContextType | undefined>(undefined);

export const PetProvider = ({ children }: { children: ReactNode }) => {
  const [state, dispatch] = useReducer(petReducer, initialState);
  const { pet, inventory, quests } = state;
  const { toast } = useToast();
  const params = useParams();
  const searchParams = useSearchParams();
  const id = params.id as string;
  const notificationCooldown = useRef(false);
  const [isRunaway, setIsRunaway] = useState(false);

  const getInitialPetData = useCallback(() => {
    if (id === '1') {
      return { pet: { ...MOCK_PET_DATA }, inventory: MOCK_INVENTORY, quests: MOCK_QUESTS };
    }
    const name = searchParams.get('name') || 'New Critter';
    const species = searchParams.get('species') || 'AI Pet';
    const element = searchParams.get('element') || 'Nature';
    let image = `https://placehold.co/400x400.png`;
    if (typeof window !== 'undefined') {
        const storedImage = sessionStorage.getItem(`petImage_${id}`);
        if (storedImage) {
            image = storedImage;
            sessionStorage.removeItem(`petImage_${id}`);
        }
    }
    return {
      pet: { ...MOCK_PET_DATA, id, name, species, elementalAffinity: element, level: 1, xp: 0, ptcn: 100,
        attributes: { strength: Math.floor(Math.random() * 5) + 1, agility: Math.floor(Math.random() * 5) + 1, intelligence: Math.floor(Math.random() * 5) + 1, vitality: Math.floor(Math.random() * 5) + 1, charisma: Math.floor(Math.random() * 5) + 1 },
        status: { mood: 100, hunger: 100, energy: 100, happiness: 100, hygiene: 100, social: 100 },
        timestamps: { lastFed: new Date().getTime(), lastPlayed: new Date().getTime(), lastGroomed: new Date().getTime(), lastSocialized: new Date().getTime() },
        personalityTraits: ['Curious'], interactionHistory: [`${name} the ${species} was just minted!`], image, badges: []
      },
      inventory: MOCK_INVENTORY,
      quests: MOCK_QUESTS
    };
  }, [id, searchParams]);

  useEffect(() => {
    dispatch({ type: 'INITIALIZE_PET', payload: getInitialPetData() });
  }, [getInitialPetData]);

  useEffect(() => {
    if (!pet || isRunaway || state.isBoarded) return;

    const interval = setInterval(() => {
      const now = new Date().getTime();
      const thirtyDaysInMs = 30 * 24 * 60 * 60 * 1000;
      if (now - pet.timestamps.lastPlayed > thirtyDaysInMs) {
          setIsRunaway(true);
          dispatch({ type: 'SET_QUESTS', payload: [
              ...quests,
              { id: 'quest_runaway', title: 'Find Your Pet!', description: `${pet.name} has run away due to neglect! Find them before it's too late.`, reward: { xp: 500 }, status: 'active', icon: Search },
            ]
          });
          toast({ variant: 'destructive', title: `Oh no! ${pet.name} has run away!`, description: 'Your pet felt neglected and has left. Complete the new quest to find them!' });
        return;
      }

      const timeSinceFed = now - pet.timestamps.lastFed;
      const timeSincePlayed = now - pet.timestamps.lastPlayed;
      const timeSinceGroomed = now - pet.timestamps.lastGroomed;
      const timeSinceSocialized = now - pet.timestamps.lastSocialized;
      const hungerDecay = timeSinceFed * (1 / (60 * 60 * 1000));
      const energyDecay = timeSincePlayed * (1 / (2 * 60 * 60 * 1000));
      const happinessDecay = timeSincePlayed * (1 / (3 * 60 * 60 * 1000));
      const hygieneDecay = timeSinceGroomed * (1 / (8 * 60 * 60 * 1000));
      const socialDecay = timeSinceSocialized * (1 / (6 * 60 * 60 * 1000));
      const newHunger = Math.max(0, pet.status.hunger - hungerDecay);
      const newEnergy = Math.max(0, pet.status.energy - energyDecay);
      const newHappiness = Math.max(0, pet.status.happiness - happinessDecay);
      const newHygiene = Math.max(0, pet.status.hygiene - hygieneDecay);
      const newSocial = Math.max(0, pet.status.social - socialDecay);
      let moodDecay = 0;
      if (newHunger < 25) moodDecay += 1;
      if (newEnergy < 25) moodDecay += 1;
      if (newHappiness < 25) moodDecay += 1;
      if (newHygiene < 25) moodDecay += 0.5;
      if (newSocial < 25) moodDecay += 0.5;
      const newMood = Math.max(0, pet.status.mood - moodDecay);
      const newStatus = { hunger: newHunger, energy: newEnergy, happiness: newHappiness, hygiene: newHygiene, social: newSocial, mood: newMood };
      dispatch({ type: 'SET_STATUS', payload: newStatus });

      if (!notificationCooldown.current && (newStatus.hunger < 30 || newStatus.energy < 40 || newStatus.mood < 50)) {
        notificationCooldown.current = true;
        createNotification({ name: pet.name, species: pet.species, status: { mood: newStatus.mood, hunger: newStatus.hunger, energy: newStatus.energy }, personalityTraits: pet.personalityTraits, interactionHistory: pet.interactionHistory.slice(0, 5) })
          .then(notification => toast({ title: notification.title, description: notification.message }))
          .catch(error => console.error('Failed to get notification:', error));
        setTimeout(() => { notificationCooldown.current = false; }, 60000);
      }
    }, 5000);
    return () => clearInterval(interval);
  }, [pet, isRunaway, quests, toast, state.isBoarded]);

    const handleInteraction = useCallback((item: InventoryItemType) => {
        if (!pet) return;
        let newStatus = { ...pet.status };
        let newHistory = [...pet.interactionHistory];
        let newXp = pet.xp + item.xp;
        let newLevel = pet.level;
        let newTimestamps = { ...pet.timestamps };
        while (newXp >= 100) { newLevel += 1; newXp -= 100; newHistory.unshift(`Leveled up to level ${newLevel}!`); }
        switch (item.type) {
            case 'food': newStatus.hunger = Math.min(100, pet.status.hunger + item.value); newTimestamps.lastFed = new Date().getTime(); newHistory.unshift(`Fed ${item.name}`); break;
            case 'toy': newStatus.happiness = Math.min(100, pet.status.happiness + item.value); newStatus.energy = Math.max(0, pet.status.energy - 10); newTimestamps.lastPlayed = new Date().getTime(); newHistory.unshift(`Played with ${item.name}`); break;
            case 'grooming': newStatus.hygiene = Math.min(100, pet.status.hygiene + item.value); newTimestamps.lastGroomed = new Date().getTime(); newHistory.unshift(`Groomed with ${item.name}`); break;
            case 'social': newStatus.social = Math.min(100, pet.status.social + item.value); newTimestamps.lastSocialized = new Date().getTime(); newHistory.unshift(`Used ${item.name} to socialize`); break;
        }
        newStatus.mood = Math.min(100, newStatus.mood + 5);
        dispatch({ type: 'SET_PET', payload: { ...pet, status: newStatus, interactionHistory: newHistory, xp: newXp, level: newLevel, timestamps: newTimestamps } });
        dispatch({ type: 'SET_INVENTORY', payload: inventory.filter(i => i.id !== item.id) });
    }, [pet, inventory]);

    const handleGetSuggestions = useCallback(async () => {
        if (!pet) return;
        dispatch({ type: 'SET_LOADING', payload: true });
        dispatch({ type: 'SET_SUGGESTIONS', payload: null });
        try {
            const battleHistory = pet.interactionHistory.filter(h => h.toLowerCase().includes('battle') || h.toLowerCase().includes('defeated'));
            const questHistory = pet.interactionHistory.filter(h => h.toLowerCase().includes('quest') || h.toLowerCase().includes('job'));
            const generalHistory = pet.interactionHistory.filter(h => !battleHistory.includes(h) && !questHistory.includes(h));
            const result = await suggestTraits({ species: pet.species, currentTraits: pet.personalityTraits, interactionHistory: generalHistory.slice(0, 10), battleHistory: battleHistory.slice(0, 10), questHistory: questHistory.slice(0, 10) });
            dispatch({ type: 'SET_SUGGESTIONS', payload: result });
        } catch (error) {
            console.error('Error getting trait suggestions:', error);
            toast({ variant: 'destructive', title: 'Error', description: 'Could not get AI suggestions. Please try again.' });
        } finally {
            dispatch({ type: 'SET_LOADING', payload: false });
        }
    }, [pet, toast]);

    const handleAcceptTrait = useCallback((trait: string) => {
        if (!pet || !state.suggestions) return;
        const suggestion = state.suggestions.suggestedTraits.find(s => s.trait === trait);
        if (!suggestion || pet.personalityTraits.includes(trait)) return;
        const newHistory = [`Learned the '${trait}' trait.`, ...pet.interactionHistory];
        dispatch({ type: 'SET_PET', payload: { ...pet, personalityTraits: [...pet.personalityTraits, trait], interactionHistory: newHistory } });
        const memoryEvent = `The pet ${pet.name} learned the trait '${trait}'. The reason given was: '${suggestion.reasoning}'. This happened after the following recent events: ${pet.interactionHistory.slice(0,3).join(', ')}.`;
        createMemoryCard({ eventDescription: memoryEvent }).then(card => {
            console.log("New Memory Card Created:", card);
            toast({ title: "New Memory Created!", description: `You can now be quizzed on how ${pet.name} learned the '${trait}' trait.` });
        }).catch(err => console.error("Failed to create memory card:", err));
        dispatch({ type: 'SET_SUGGESTIONS', payload: null });
    }, [pet, state.suggestions, toast]);

    const handleSendMessage = useCallback(async (messageContent: string) => {
        if (!pet) return;
        const userMessage: Message = { role: 'user', content: messageContent };
        dispatch({ type: 'ADD_MESSAGE', payload: userMessage });
        dispatch({ type: 'SET_PET_TYPING', payload: true });
        try {
            const result = await chatWithPet({ name: pet.name, species: pet.species, level: pet.level, personalityTraits: pet.personalityTraits, userMessage: messageContent, chatHistory: [...state.messages, userMessage].slice(-6).map(m => ({role: m.role as 'user' | 'model', content: m.content})) });
            const petMessage: Message = { role: 'model', content: result.response };
            dispatch({ type: 'ADD_MESSAGE', payload: petMessage });
            dispatch({ type: 'SET_PET', payload: { ...pet, interactionHistory: [`Chat with owner: User said "${messageContent}", Pet replied "${result.response}"`, ...pet.interactionHistory] } });
        } catch (error) {
            console.error('Error chatting with pet:', error);
            toast({ variant: 'destructive', title: 'Chat Error', description: 'Could not get a response from your pet.' });
            dispatch({ type: 'ADD_MESSAGE', payload: { role: 'model', content: "..." } });
        } finally {
            dispatch({ type: 'SET_PET_TYPING', payload: false });
        }
    }, [pet, state.messages, toast]);

    const handleStartTraining = useCallback(async () => {
        if (!pet) return;
        if (pet.status.energy < 20) {
            toast({ variant: 'destructive', title: 'Not Enough Energy', description: `${pet.name} is too tired to train right now.` });
            return;
        }
        dispatch({ type: 'START_TRAINING' });
        try {
            const result = await trainInGym({ name: pet.name, species: pet.species, level: pet.level, attributes: pet.attributes });
            dispatch({ type: 'SET_TRAINING_RESULT', payload: result });
            let newXp = pet.xp + result.xpEarned;
            let newLevel = pet.level;
            const newAttributes = { ...pet.attributes, [result.attribute]: pet.attributes[result.attribute] + result.statIncrease };
            const history = [`Completed training: ${result.trainingLog} (+${result.xpEarned} XP, +${result.statIncrease} ${result.attribute})`, ...pet.interactionHistory];
            while (newXp >= 100) { newLevel += 1; newXp -= 100; history.unshift(`Leveled up to level ${newLevel}!`); }
            dispatch({ type: 'SET_PET', payload: { ...pet, xp: newXp, level: newLevel, attributes: newAttributes, interactionHistory: history, status: { ...pet.status, energy: Math.max(0, pet.status.energy - 20) } } });
        } catch (error) {
            console.error('Error in training:', error);
            toast({ variant: 'destructive', title: 'Training Error', description: 'Could not complete the training session. Please try again.' });
            dispatch({ type: 'FINISH_TRAINING' });
        }
    }, [pet, toast]);

    const handleFinishTraining = useCallback(() => {
        if (!pet || !state.trainingResult) return;
        toast({ title: "Training Complete!", description: `${pet.name}'s ${state.trainingResult.attribute} improved!` });
        dispatch({ type: 'FINISH_TRAINING' });
    }, [pet, toast, state.trainingResult]);

    const handleStartBattle = useCallback(async (opponent: OpponentType) => {
        if (!pet || !opponent) return;
        if (pet.level < 3) {
            toast({ variant: 'destructive', title: 'Arena Locked', description: 'Your pet must reach Level 3 to enter the Battle Arena.' });
            return;
        }
        if (pet.status.energy < 30) {
            toast({ variant: 'destructive', title: 'Not Enough Energy', description: `${pet.name} is too tired to battle.` });
            return;
        }
        const env = BATTLE_ENVIRONMENTS[Math.floor(Math.random() * BATTLE_ENVIRONMENTS.length)];
        dispatch({ type: 'START_BATTLE', payload: { opponent, environment: env } });
        try {
            const result = await battle({ player: { name: pet.name, species: pet.species, level: pet.level, attributes: pet.attributes, personalityTraits: pet.personalityTraits }, opponent: { name: opponent.name, species: opponent.species, level: opponent.level, attributes: opponent.attributes, personalityTraits: opponent.personalityTraits }, environment: env });
            dispatch({ type: 'SET_BATTLE_RESULT', payload: result });
            dispatch({ type: 'SET_PET', payload: { ...pet, status: { ...pet.status, energy: Math.max(0, pet.status.energy - 30) } } });
        } catch (error) {
            console.error('Error in battle:', error);
            toast({ variant: 'destructive', title: 'Battle Error', description: 'Could not complete the battle. Please try again.' });
            dispatch({ type: 'FINISH_BATTLE' });
        }
    }, [pet, toast]);

    const handleFinishBattle = useCallback(() => {
        if (!pet || !state.battleResult || !state.selectedOpponent) return;
        if (state.battleResult.winner === 'player') {
            let newXp = pet.xp + state.selectedOpponent.reward.xp;
            let newLevel = pet.level;
            let newHistory = [`Defeated ${state.selectedOpponent.name} in battle and earned ${state.selectedOpponent.reward.xp} XP! Battle Log: ${state.battleResult.battleLog}`, ...pet.interactionHistory];
            let newBadges = [...pet.badges];
            const badgeId = `battle_${state.selectedOpponent.id}_badge`;
            if (!newBadges.some(b => b.id === badgeId)) newBadges.push({ id: badgeId, icon: TrophyBadgeIcon, description: `Victor against ${state.selectedOpponent.name}` });
            while (newXp >= 100) { newLevel += 1; newXp -= 100; newHistory.unshift(`Leveled up to level ${newLevel}!`); }
            dispatch({ type: 'SET_PET', payload: { ...pet, xp: newXp, level: newLevel, interactionHistory: newHistory, badges: newBadges } });
            toast({ title: "Victory!", description: `You defeated ${state.selectedOpponent.name} and earned ${state.selectedOpponent.reward.xp} PTCN.` });
        } else {
            dispatch({ type: 'SET_PET', payload: { ...pet, interactionHistory: [`Was defeated by ${state.selectedOpponent.name} in battle. Battle Log: ${state.battleResult.battleLog}`, ...pet.interactionHistory] } });
            toast({ variant: 'destructive', title: "Defeat", description: `You were defeated by ${state.selectedOpponent.name}. Better luck next time!` });
        }
        dispatch({ type: 'FINISH_BATTLE' });
    }, [pet, state.battleResult, state.selectedOpponent, toast]);
    
    const handleSelectJob = (job: JobType | null) => dispatch({ type: 'SELECT_JOB', payload: job });

    const handleStartJob = useCallback(async () => {
        if (!pet || !state.selectedJob) return;
        if (pet.status.energy < 25) {
            toast({ variant: 'destructive', title: 'Not Enough Energy', description: `${pet.name} is too tired to work right now.` });
            return;
        }
        dispatch({ type: 'START_JOB' });
        try {
            const result = await performJob({ name: pet.name, species: pet.species, attributes: pet.attributes, personalityTraits: pet.personalityTraits, job: state.selectedJob });
            dispatch({ type: 'SET_JOB_RESULT', payload: result });
            const newPTCN = pet.ptcn + result.bitsEarned;
            let newXp = pet.xp + result.xpEarned;
            let newLevel = pet.level;
            const history = [`Completed job '${state.selectedJob?.title}', earning ${result.bitsEarned} PTCN and ${result.xpEarned} XP. Log: ${result.jobLog}`, ...pet.interactionHistory];
            while (newXp >= 100) { newLevel += 1; newXp -= 100; history.unshift(`Leveled up to level ${newLevel}!`); }
            dispatch({ type: 'SET_PET', payload: { ...pet, ptcn: newPTCN, xp: newXp, level: newLevel, interactionHistory: history, status: { ...pet.status, energy: Math.max(0, pet.status.energy - 25) } } });
        } catch (error) {
            console.error("Error performing job:", error);
            toast({ variant: 'destructive', title: 'Job Error', description: 'Could not complete the job.' });
            dispatch({ type: 'FINISH_JOB' });
        }
    }, [pet, state.selectedJob, toast]);

    const handleFinishJob = useCallback(() => {
        dispatch({ type: 'FINISH_JOB' });
        toast({ title: 'Job Complete!', description: `${pet?.name} has returned from work.` });
    }, [pet, toast]);

    const handleTransfer = useCallback((recipientAddress: string) => {
        if (!pet) return;
        if (!recipientAddress) {
            toast({ variant: 'destructive', title: 'Transfer Error', description: 'Recipient address cannot be empty.' });
            return;
        }
        console.log(`Simulating transfer of ${pet.name} to ${recipientAddress}`);
        dispatch({ type: 'SET_PET', payload: { ...pet, interactionHistory: [`Transferred to a new owner at ${recipientAddress}.`, ...pet.interactionHistory] } });
        dispatch({ type: 'TRANSFER_PET' });
        toast({ title: 'Transfer Initiated!', description: `${pet.name} is on their way to a new home.` });
    }, [pet, toast]);

    const handleListForSale = useCallback((price: number) => {
        if (!pet) return;
        if (price <= 0) {
            toast({ variant: 'destructive', title: 'Listing Error', description: 'Price must be greater than zero.' });
            return;
        }
        console.log(`Simulating listing ${pet.name} for sale for ${price} PTCN`);
        dispatch({ type: 'SET_PET', payload: { ...pet, interactionHistory: [`Listed for sale for ${price} PTCN.`, ...pet.interactionHistory] } });
        dispatch({ type: 'LIST_FOR_SALE' });
        toast({ title: 'Pet Listed!', description: `${pet.name} is now listed in your shop for ${price} PTCN.` });
    }, [pet, toast]);

    const handleEnrollInDayCare = useCallback((service: DayCareServiceType) => {
        if (!pet) return;
        dispatch({ type: 'SET_BOARDED', payload: { isBoarded: true, service } });
        dispatch({ type: 'SET_PET', payload: { ...pet, interactionHistory: [`Enrolled in ${service.name} Day Care.`, ...pet.interactionHistory] } });
        toast({ title: 'Day Care Enrollment', description: `${pet.name} has been checked into ${service.name}.` });
    }, [pet, toast]);

    const handleRetrieveFromDayCare = useCallback(async () => {
        if (!pet || !state.boardedIn) return;
        
        try {
            const report = await createDayCareReport({
                name: pet.name,
                species: pet.species,
                personalityTraits: pet.personalityTraits,
                dayCareName: state.boardedIn.name,
            });
            toast({
                title: `${pet.name} is back!`,
                description: `While at ${state.boardedIn.name}, your pet ${report.report}. They're now fully rested!`,
            });
            dispatch({ type: 'SET_PET', payload: { ...pet, interactionHistory: [`Retrieved from Day Care. Report: ${report.report}`, ...pet.interactionHistory], status: { ...pet.status, energy: 100, mood: Math.min(100, pet.status.mood + 20) } } });
        } catch (error) {
            console.error("Error creating day care report:", error);
            toast({ title: 'Welcome Back!', description: `${pet.name} has been retrieved from the Day Care, fully rested.` });
            dispatch({ type: 'SET_PET', payload: { ...pet, interactionHistory: [`Retrieved from Day Care.`, ...pet.interactionHistory], status: { ...pet.status, energy: 100, mood: Math.min(100, pet.status.mood + 20) } } });
        } finally {
            dispatch({ type: 'SET_BOARDED', payload: { isBoarded: false, service: null } });
        }
    }, [pet, toast, state.boardedIn]);
  
    const handleCompleteQuest = useCallback((questId: string) => {
        if (!pet) return;
        const quest = quests.find(q => q.id === questId);
        if (!quest || quest.status !== 'active') return;

        if (quest.id === 'quest_runaway') {
            setIsRunaway(false);
            dispatch({ type: 'SET_PET', payload: { ...pet, timestamps: { ...pet.timestamps, lastPlayed: new Date().getTime() }, status: { mood: 50, hunger: 50, energy: 50, happiness: 50, hygiene: 50, social: 50 }, interactionHistory: [`Found ${pet.name} and brought them home!`, ...pet.interactionHistory] } });
            toast({ title: `Welcome Home, ${pet.name}!`, description: 'You found your pet! They seem happy to be back. Take good care of them!' });
        }

        let newXp = pet.xp + quest.reward.xp;
        let newLevel = pet.level;
        let newHistory = [`Completed quest: "${quest.title}" and earned ${quest.reward.xp} XP!`, ...pet.interactionHistory];
        let newBadges = [...pet.badges];
        const badgeId = `quest_${quest.id}_badge`;

        if (!newBadges.some(b => b.id === badgeId)) {
            newBadges.push({ id: badgeId, icon: QuestBadgeIcon, description: `Completed: ${quest.title}` });
        }

        while (newXp >= 100) {
            newLevel += 1;
            newXp -= 100;
            newHistory.unshift(`Leveled up to level ${newLevel}!`);
        }

        dispatch({ type: 'SET_PET', payload: { ...pet, xp: newXp, level: newLevel, interactionHistory: newHistory, badges: newBadges } });
        dispatch({ type: 'SET_QUESTS', payload: quests.map(q => q.id === questId ? { ...q, status: 'completed' } : q) });
    }, [pet, quests, toast]);
  
  const value = {
    pet,
    inventory,
    quests,
    state,
    opponents: MOCK_OPPONENTS,
    battleEnvironments: BATTLE_ENVIRONMENTS,
    jobs: MOCK_JOBS,
    isRunaway,
    dispatch,
    handleInteraction,
    handleGetSuggestions,
    handleAcceptTrait,
    handleSendMessage,
    handleStartTraining,
    handleFinishTraining,
    handleStartBattle,
    handleFinishBattle,
    handleSelectJob,
    handleStartJob,
    handleFinishJob,
    handleTransfer,
    handleListForSale,
    handleEnrollInDayCare,
    handleRetrieveFromDayCare,
    handleCompleteQuest,
  };

  return <PetContext.Provider value={value}>{children}</PetContext.Provider>;
};

export const usePet = () => {
  const context = useContext(PetContext);
  if (context === undefined) {
    throw new Error('usePet must be used within a PetProvider');
  }
  return context;
};
