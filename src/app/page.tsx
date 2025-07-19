import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import Link from "next/link";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24 space-y-8">
      <div className="text-center">
        <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl md:text-6xl">
          Welcome to CritterCraft Companion!
        </h1>
        <p className="mt-4 text-muted-foreground md:text-xl">
          Your AI-powered guide to developing your digital pets.
        </p>
      </div>

      <div className="flex items-center gap-8">
        <Card className="w-full max-w-sm">
          <CardHeader>
            <CardTitle>Your First Critter</CardTitle>
            <CardDescription>
              Meet Sparky, your new RoboDog. Let's see how he's doing.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              View your critter's profile to check its status, manage its
              personality, and see its history.
            </p>
          </CardContent>
          <CardFooter>
            <Button asChild className="w-full">
              <Link href="/pet/1">View Sparky's Profile</Link>
            </Button>
          </CardFooter>
        </Card>

        <Separator orientation="vertical" className="h-48" />

        <Card className="w-full max-w-sm">
          <CardHeader>
            <CardTitle>Create a New Pet</CardTitle>
            <CardDescription>
              Mint a brand new Critter and start your journey.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              Choose a species and a name to bring your new companion to life.
              What will you create?
            </p>
          </CardContent>
          <CardFooter>
            <Button asChild className="w-full" variant="secondary">
              <Link href="/pet/create">Create a New Pet</Link>
            </Button>
          </CardFooter>
        </Card>
      </div>
    </main>
  );
}
