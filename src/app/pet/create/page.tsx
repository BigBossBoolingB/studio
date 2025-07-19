
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Sparkles } from 'lucide-react';

export default function CreatePetPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [species, setSpecies] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !species) {
      // Basic validation
      return;
    }

    setIsLoading(true);

    // In a real application, you would call the `mint_pet_nft` extrinsic here.
    // For now, we'll simulate the process with a short delay and then navigate
    // to a "new" pet's profile.
    setTimeout(() => {
      // We'll just navigate to a new pet ID, for demonstration.
      // In a real app, the new pet ID would come from the blockchain event.
      // We can also pass the name and species via query params to the profile page
      // so it can use them.
      const query = new URLSearchParams({ name, species }).toString();
      router.push(`/pet/2?${query}`);
    }, 1500);
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24">
      <Card className="w-full max-w-md">
        <form onSubmit={handleSubmit}>
          <CardHeader>
            <CardTitle>Create a New Critter</CardTitle>
            <CardDescription>
              Bring a new companion to life. Choose its species and give it a
              name.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="species">Species</Label>
              <Input
                id="species"
                placeholder="e.g., PixelCat, RoboDog, FloraFox"
                value={species}
                onChange={(e) => setSpecies(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                placeholder="e.g., Sparky, Luna, Moss"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
          </CardContent>
          <CardFooter>
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? (
                'Minting...'
              ) : (
                <>
                  <Sparkles className="mr-2 h-4 w-4" />
                  Mint Your Pet
                </>
              )}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </main>
  );
}
