import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center p-24 space-y-8">
      <div className="text-center">
        <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl md:text-6xl">
          Welcome to CritterCraft Companion!
        </h1>
        <p className="mt-4 text-muted-foreground md:text-xl">
          Your one-stop-shop for managing your digital pets.
        </p>
      </div>
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Get Started</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            It looks like you don't have any critters yet. Let's create your
            first one!
          </p>
        </CardContent>
      </Card>
    </main>
  );
}
