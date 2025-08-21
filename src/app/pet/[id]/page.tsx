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
import { Search, Home, Users, Store, Vote } from 'lucide-react';
import { PetQuestsCard } from '@/components/critter/PetQuestsCard';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { PetElementalAffinityCard } from '@/components/critter/PetElementalAffinityCard';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { PetTrainingGymCard } from '@/components/critter/PetTrainingGymCard';
import { PetBattleArenaCard } from '@/components/critter/PetBattleArenaCard';
import { PetJobsCard } from '@/components/critter/PetJobsCard';
import { PetTransferCard } from '@/components/critter/PetTransferCard';
import { PetDayCareCard } from '@/components/critter/PetDayCareCard';

function PetProfileContent() {
  const {
    pet,
    quests,
    state,
    inventory,
    opponents,
    battleEnvironments,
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
      <main className="container mx-auto p-4 md:p-8 lg:p-12">
        <Card className="mx-auto w-full max-w-2xl text-center">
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
    <main className="container mx-auto p-4 md:p-8 lg:p-12">
      <header className="mb-6 flex items-center justify-between gap-4">
        <div />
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
      </header>
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-1">
          <PetInfoCard pet={pet} />
          <PetStatusCard />
          <PetInventoryCard inventory={inventory} />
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
            isBoarded={state.isBoarded}
            onEnroll={handleEnrollInDayCare}
            onRetrieve={handleRetrieveFromDayCare}
          />
          <PetJobsCard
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
            opponents={opponents}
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
          <PetQuestsCard quests={quests} onCompleteQuest={handleCompleteQuest} />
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

import { PetProvider } from '@/context/PetContext';

export default function PetProfilePage() {
  return (
    <PetProvider>
      <PetProfileContent />
    </PetProvider>
  );
}
