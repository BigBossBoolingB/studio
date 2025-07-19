import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import Link from "next/link";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center p-24 space-y-8">
      <div className="text-center">
        <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl md:text-6xl">
          Welcome to CritterCraft Companion!
        </h1>
        <p className="mt-4 text-muted-foreground md:text-xl">
          Your AI-powered guide to developing your digital pets.
        </p>
      </div>

      <Card className="w-full max-w-md">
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
    </main>
  );
}
