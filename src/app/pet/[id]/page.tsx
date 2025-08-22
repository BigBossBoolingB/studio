
/**
 * @fileoverview This file defines the main pet profile page.
 * It serves as the central hub for all interactions with a specific pet.
 * This page uses the PetProvider to access and manage pet state and interactions.
 */
'use client';

import { usePet } from '@/context/PetContext';
import { PetInfoCard } from '@/components/critter/PetInfoCard';
import { PetStatusCard } from '@/components/critter/PetStatusCard';
import { PetInventoryCard } from '@/components/critter/PetInventoryCard';
import { PetAttributesCard } from '@/components/critter/PetAttributesCard';
import { PetPersonalityCard } from '@/components/critter/PetPersonalityCard';
import { PetEvolutionCard } from '@/components/critter/PetEvolutionCard';
import { PetHistoryCard } from '@/components/critter/PetHistoryCard';
import { PetChatCard } from '@/components/critter/PetChatCard';
import { PetQuestsCard } from '@/components/critter/PetQuestsCard';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { PetElementalAffinityCard } from '@/components/critter/PetElementalAffinityCard';
import { PetTrainingGymCard } from '@/components/critter/PetTrainingGymCard';
import { PetBattleArenaCard } from '@/components/critter/PetBattleArenaCard';
import { PetJobsCard } from '@/components/critter/PetJobsCard';
import { PetTransferCard } from '@/components/critter/PetTransferCard';
import { PetDayCareCard } from '@/components/critter/PetDayCareCard';
import { PetProvider } from '@/context/PetContext';
import { PetListForSaleCard } from '@/components/critter/PetListForSaleCard';
import { DayCareServiceType, JobType, OpponentType, BadgeType, InventoryItemType, QuestType as QuestTypeDefinition } from '@/context/PetContext';
import { TrainInGymOutput } from '@/ai/flows/train-in-gym-flow';
import { BattleOutput } from '@/ai/flows/battle-flow';
import { PerformJobOutput } from '@/ai/flows/perform-job-flow';
import { MOCK_SERVICES } from '@/components/critter/PetDayCareCard';


export type PetType = {
  id: string;
  name: string;
  species: string;
  owner: string;
  image: string;
  level: number;
  xp: number;
  ptcn: number;
  attributes: {
    strength: number;
    agility: number;
    intelligence: number;
    vitality: number;
    charisma: number;
  };
  elementalAffinity: string;
  status: {
    mood: number;
    hunger: number;
    energy: number;
    happiness: number;
    hygiene: number;
    social: number;
  };
  timestamps: {
    lastFed: number;
    lastPlayed: number;
    lastGroomed: number;
    lastSocialized: number;
  };
  personalityTraits: string[];
  interactionHistory: string[];
  badges: BadgeType[];
};

export type QuestType = QuestTypeDefinition;
export type BattleResultType = BattleOutput;

function PetProfileContent() {
  const {
    pet,
    quests,
    state,
    inventory,
    opponents,
    jobs,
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
    isRunaway,
  } = usePet();

  if (!pet) {
    return (
      <main className="container mx-auto flex min-h-screen items-center justify-center p-4 md:p-8 lg:p-12">
        <p>Loading pet...</p>
      </main>
    );
  }

  if (isRunaway) {
    return (
      <main className="flex-1 space-y-4 p-4 md:p-8 pt-6">
        <Card className="mx-auto w-full max-w-2xl text-center glowing-border">
          <CardHeader>
            <CardTitle>{pet.name} Has Run Away!</CardTitle>
            <CardDescription>
              After 30 days of neglect, your pet has left to find a new home.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="mb-6 text-muted-foreground">
              There is still a chance to find them. Complete the quest below to
              bring {pet.name} home.
            </p>
            <PetQuestsCard
              quests={quests.filter((q) => q.id === 'quest_runaway')}
              onCompleteQuest={handleCompleteQuest}
            />
          </CardContent>
        </Card>
      </main>
    );
  }

  return (
    <main className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-1">
          <PetInfoCard pet={pet} isForSale={state.isForSale} />
          <PetStatusCard />
          <PetInventoryCard inventory={inventory} />
          <PetListForSaleCard
            onListForSale={handleListForSale}
            isForSale={state.isForSale}
          />
          <PetTransferCard
            onTransfer={handleTransfer}
            isTransferred={state.isTransferred}
          />
        </div>
        <div className="space-y-6 lg:col-span-2">
          <PetChatCard
            petName={pet.name}
            messages={state.messages}
            isTyping={state.isPetTyping}
            onSendMessage={handleSendMessage}
          />
          <PetDayCareCard
            pet={pet}
            services={MOCK_SERVICES}
            isBoarded={state.isBoarded}
            onEnroll={handleEnrollInDayCare}
            onRetrieve={handleRetrieveFromDayCare}
          />
          <PetJobsCard
            pet={pet}
            jobs={jobs}
            selectedJob={state.selectedJob}
            onSelectJob={handleSelectJob}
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
            pet={pet}
            opponents={opponents}
            selectedOpponent={state.selectedOpponent}
            onSelectOpponent={(opp: OpponentType | null) => handleStartBattle(opp!)}
            isBattling={state.isBattling}
            battleResult={state.battleResult}
            onFinishBattle={handleFinishBattle}
            battleEnvironment={state.battleEnvironment}
          />
          <PetAttributesCard attributes={pet.attributes} />
          <PetElementalAffinityCard elementalAffinity={pet.elementalAffinity} />
          <PetPersonalityCard traits={pet.personalityTraits} />
          <PetQuestsCard quests={quests.filter(q => q.id !== 'quest_runaway')} onCompleteQuest={handleCompleteQuest} />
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


export default function PetProfilePage() {
  return (
    <PetProvider>
      <PetProfileContent />
    </PetProvider>
  );
}
