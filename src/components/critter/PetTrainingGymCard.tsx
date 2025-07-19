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
import { Loader, Dumbbell, Star, ChevronRight } from 'lucide-react';
import { TrainInGymOutput } from '@/ai/flows/train-in-gym-flow';

interface PetTrainingGymCardProps {
  isTraining: boolean;
  trainingResult: TrainInGymOutput | null;
  onStartTraining: () => void;
  onFinishTraining: () => void;
}

export function PetTrainingGymCard({
  isTraining,
  trainingResult,
  onStartTraining,
  onFinishTraining,
}: PetTrainingGymCardProps) {
  
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Dumbbell className="text-primary" />
          Training Gym
        </CardTitle>
        <CardDescription>
          Improve your pet's core attributes through specialized, level-appropriate training exercises.
        </CardDescription>
      </CardHeader>
      <CardContent className="min-h-[150px] flex items-center justify-center">
        {isTraining ? (
          <div className="flex flex-col items-center gap-4 text-center">
            <Loader className="animate-spin h-8 w-8 text-primary" />
            <p className="text-muted-foreground">Training in progress...</p>
          </div>
        ) : trainingResult ? (
          <div className="w-full space-y-4 text-center">
            <h3 className="text-lg font-bold flex items-center justify-center gap-2 text-green-400">
                <Star /> Training Complete!
            </h3>
            <div className="text-base text-muted-foreground bg-secondary/50 p-4 rounded-md">
                <p>{trainingResult.trainingLog}</p>
                <p className="font-bold text-foreground mt-2">
                    {trainingResult.attributeImproved.charAt(0).toUpperCase() + trainingResult.attributeImproved.slice(1)} +{trainingResult.improvementAmount}
                </p>
            </div>
          </div>
        ) : (
          <div className="text-center">
            <p className="text-muted-foreground">
              Your pet is ready for a training session.
            </p>
          </div>
        )}
      </CardContent>
      <CardFooter>
        {trainingResult ? (
            <Button className="w-full" onClick={onFinishTraining}>
              Finish Training <ChevronRight className="ml-2"/>
            </Button>
        ) : (
          <Button className="w-full" onClick={onStartTraining} disabled={isTraining}>
            <Dumbbell className="mr-2" />
            Start Training Session
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}
