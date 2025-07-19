"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { PetHistoryEvent } from "@/lib/types";
import { formatDistanceToNow } from "date-fns";
import { ScrollText, Utensils, Zap, Star } from "lucide-react";

interface InteractionHistoryProps {
  history: PetHistoryEvent[];
}

const actionIcons: Record<string, React.ReactNode> = {
  Fed: <Utensils className="h-5 w-5 text-accent" />,
  Played: <Zap className="h-5 w-5 text-accent" />,
  Quest: <Star className="h-5 w-5 text-accent" />,
  Default: <ScrollText className="h-5 w-5 text-accent" />,
};

function getIconForAction(action: string) {
  return actionIcons[action] || actionIcons.Default;
}

export function InteractionHistory({ history }: InteractionHistoryProps) {
  const sortedHistory = [...history].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  return (
    <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300">
      <CardHeader>
        <div className="flex items-center gap-2">
          <ScrollText className="h-6 w-6 text-accent" />
          <CardTitle className="text-2xl font-headline">Interaction History</CardTitle>
        </div>
        <CardDescription>A log of your pet's recent activities.</CardDescription>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-72 w-full">
          <div className="space-y-4 pr-4">
            {sortedHistory.map((event, index) => (
              <div key={index} className="flex items-start gap-4 p-3 rounded-lg bg-secondary/50 border border-border/50 hover:bg-secondary transition-colors">
                <div className="mt-1">
                    {getIconForAction(event.action)}
                </div>
                <div className="flex-1">
                  <div className="flex justify-between items-center">
                    <p className="font-semibold text-foreground">{event.action}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatDistanceToNow(new Date(event.timestamp), { addSuffix: true })}
                    </p>
                  </div>
                  <p className="text-sm text-muted-foreground">{event.details}</p>
                </div>
              </div>
            ))}
             {sortedHistory.length === 0 && (
                <div className="text-center py-10 text-muted-foreground">No history yet.</div>
             )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
