
'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { QuestType } from '@/app/pet/[id]/page';
import { CheckCircle2 } from 'lucide-react';
import { QuestIcon } from '../icons/QuestIcon';

interface PetQuestsCardProps {
  quests: QuestType[];
  onCompleteQuest: (questId: string) => void;
}

export function PetQuestsCard({
  quests,
  onCompleteQuest,
}: PetQuestsCardProps) {
  const activeQuests = quests.filter((q) => q.status === 'active');
  const completedQuests = quests.filter((q) => q.status === 'completed');

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <QuestIcon className="text-yellow-400" />
          Active Quests
        </CardTitle>
        <CardDescription>
          Complete quests to earn rewards and develop your pet.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {activeQuests.length > 0 ? (
          activeQuests.map((quest) => (
            <div
              key={quest.id}
              className="p-4 border rounded-lg flex items-start justify-between gap-4"
            >
              <div className="flex items-start gap-4">
                <quest.icon className="h-6 w-6 text-accent mt-1" />
                <div>
                  <h4 className="font-bold text-lg">{quest.title}</h4>
                  <p className="text-sm text-muted-foreground">
                    {quest.description}
                  </p>
                  <p className="text-sm font-semibold text-primary mt-1">
                    Reward: {quest.reward.xp} XP
                  </p>
                </div>
              </div>
              <Button size="sm" onClick={() => onCompleteQuest(quest.id)}>
                Complete
              </Button>
            </div>
          ))
        ) : (
          <p className="text-sm text-muted-foreground text-center p-4">
            No active quests.
          </p>
        )}
        {completedQuests.length > 0 && (
          <div>
            <h3 className="text-lg font-semibold mt-6 mb-2 flex items-center gap-2">
                <CheckCircle2 className="text-green-500"/>
                Completed Quests
            </h3>
            <div className="space-y-2">
              {completedQuests.map((quest) => (
                <div key={quest.id} className="flex items-center gap-2 p-2 border rounded-lg bg-muted/50">
                   <quest.icon className="h-5 w-5 text-muted-foreground" />
                   <span className="text-muted-foreground line-through">{quest.title}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
