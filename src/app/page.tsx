import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { PawPrint } from "lucide-react";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-8">
      <div className="text-center mb-8">
        <h1 className="text-5xl font-bold tracking-tighter mb-2">
          CritterCraft Companion
        </h1>
        <p className="text-lg text-muted-foreground">
          Your companion for virtual pets with evolving personalities.
        </p>
      </div>

      <Card className="w-full max-w-md shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <PawPrint className="text-accent" />
            Welcome, Caretaker!
          </CardTitle>
          <CardDescription>
            Your journey with your new digital friend starts here.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="mb-6">
            Get ready to raise, nurture, and watch your critter's unique
            personality unfold based on your interactions.
          </p>
          <Button className="w-full" size="lg">
            Create Your First Critter
          </Button>
        </CardContent>
      </Card>
    </main>
  );
}