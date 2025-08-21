
'use client';

import { BadgeType } from '@/context/PetContext';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

interface PetBadgesProps {
  badges: BadgeType[];
}

export function PetBadges({ badges }: PetBadgesProps) {
  if (!badges || badges.length === 0) {
    return null;
  }

  return (
    <div className="absolute bottom-2 left-2 right-2 p-1 bg-black/50 rounded-full flex justify-center items-center gap-2">
      <TooltipProvider>
        {badges.slice(0, 5).map((badge) => (
          <Tooltip key={badge.id}>
            <TooltipTrigger asChild>
              <div className="h-8 w-8 bg-background rounded-full flex items-center justify-center shadow-md hover:scale-110 transition-transform cursor-pointer">
                <badge.icon className="h-5 w-5" />
              </div>
            </TooltipTrigger>
            <TooltipContent>
              <p>{badge.description}</p>
            </TooltipContent>
          </Tooltip>
        ))}
      </TooltipProvider>
    </div>
  );
}
