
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
import { Loader, Star, ChevronRight } from 'lucide-react';
import { PerformJobOutput } from '@/ai/flows/perform-job-flow';
import { JobType } from '@/context/PetContext';
import { cn } from '@/lib/utils';
import { JobsIcon } from '../icons/JobsIcon';

interface PetJobsCardProps {
  jobs: JobType[];
  selectedJob: JobType | null;
  onSelectJob: (job: JobType | null) => void;
  isWorking: boolean;
  jobResult: PerformJobOutput | null;
  onStartJob: () => void;
  onFinishJob: () => void;
}

export function PetJobsCard({
  jobs,
  selectedJob,
  onSelectJob,
  isWorking,
  jobResult,
  onStartJob,
  onFinishJob,
}: PetJobsCardProps) {
  
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <JobsIcon className="text-primary" />
          Available Jobs
        </CardTitle>
        <CardDescription>
          Put your pet to work to earn PTCN and XP. Better stats lead to better rewards.
        </CardDescription>
      </CardHeader>
      <CardContent className="min-h-[200px] flex flex-col items-center justify-center">
        {isWorking ? (
          <div className="flex flex-col items-center gap-4 text-center">
            <Loader className="animate-spin h-8 w-8 text-primary" />
            <p className="text-muted-foreground">Your pet is on the job...</p>
          </div>
        ) : jobResult ? (
          <div className="w-full space-y-4 text-center">
            <h3 className="text-lg font-bold flex items-center justify-center gap-2 text-green-400">
              <Star /> Job Complete!
            </h3>
            <div className="text-base text-muted-foreground bg-secondary/50 p-4 rounded-md">
              <p>{jobResult.jobLog}</p>
              <p className="font-bold text-foreground mt-2">
                Earned: {jobResult.bitsEarned} PTCN & {jobResult.xpEarned} XP
              </p>
            </div>
          </div>
        ) : (
          <div className="w-full space-y-4">
            <h4 className="font-semibold text-center">Choose a Job</h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {jobs.map((job) => (
                <div
                  key={job.id}
                  onClick={() => onSelectJob(job)}
                  className={cn(
                    'p-3 border-2 rounded-lg cursor-pointer transition-all text-center',
                    selectedJob?.id === job.id
                      ? 'border-primary bg-primary/10'
                      : 'border-transparent hover:border-primary/50'
                  )}
                >
                  <p className="font-bold">{job.title}</p>
                  <p className="text-sm text-muted-foreground">
                    Requires: {job.requiredAttribute}
                  </p>
                  <p className="text-sm text-primary font-semibold mt-1">
                    ~{job.baseReward} PTCN
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
      <CardFooter>
        {jobResult ? (
          <Button className="w-full" onClick={onFinishJob}>
            Collect Rewards <ChevronRight className="ml-2" />
          </Button>
        ) : (
          <Button
            className="w-full"
            onClick={onStartJob}
            disabled={isWorking || !selectedJob}
          >
            <JobsIcon className="mr-2" />
            Start Job
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}
