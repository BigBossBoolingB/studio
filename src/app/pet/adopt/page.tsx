
'use client';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Home } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

const adoptablePets = [
  {
    id: '101',
    name: 'Mossling',
    species: 'Rock Frog',
    element: 'Nature',
    image: 'https://storage.googleapis.com/genkit-assets/critter-forge/v2-mossling.png',
    dataAiHint: 'rock frog',
    description: 'A quiet and gentle soul who loves basking in the sun.',
  },
  {
    id: '102',
    name: 'Cinder',
    species: 'Flame Squirrel',
    element: 'Fire',
    image: 'https://storage.googleapis.com/genkit-assets/critter-forge/v2-cinder.png',
    dataAiHint: 'fire squirrel',
    description: 'Energetic and a bit mischievous, Cinder loves adventure.',
  },
  {
    id: '103',
    name: 'Nimbus',
    species: 'Cloud Cat',
    element: 'Light',
    image: 'https://storage.googleapis.com/genkit-assets/critter-forge/v2-nimbus.png',
    dataAiHint: 'cloud cat',
    description: 'A fluffy daydreamer who enjoys long naps and gentle pets.',
  },
   {
    id: '104',
    name: 'Bolt',
    species: 'Electric Eel',
    element: 'Water',
    image: 'https://storage.googleapis.com/genkit-assets/critter-forge/v2-bolt.png',
    dataAiHint: 'electric eel',
    description: 'Loves to swim and is full of shocking surprises.',
  },
  {
    id: '105',
    name: 'Petal',
    species: 'Flower Sprite',
    element: 'Nature',
    image: 'https://storage.googleapis.com/genkit-assets/critter-forge/v2-petal.png',
    dataAiHint: 'flower fairy',
    description: 'A tiny sprite that smells like fresh flowers after rain.',
  },
  {
    id: '106',
    name: 'Geary',
    species: 'Clockwork Mouse',
    element: 'Tech',
    image: 'https://storage.googleapis.com/genkit-assets/critter-forge/v2-geary.png',
    dataAiHint: 'robot mouse',
    description: 'A meticulous and clever friend who is always on time.',
  },
];

export default function AdoptPetPage() {
  return (
    <main className="flex min-h-screen flex-col items-center p-8 md:p-12">
      <header className="w-full max-w-7xl flex justify-between items-center mb-8">
        <div className="text-left">
            <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl">
            Adoption Center
            </h1>
            <p className="mt-2 text-muted-foreground md:text-xl">
            Find your new best friend.
            </p>
        </div>
        <Button asChild variant="outline">
          <Link href="/">
            <Home className="mr-2" />
            Back to Home
          </Link>
        </Button>
      </header>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 w-full max-w-7xl">
        {adoptablePets.map((pet) => (
          <Card key={pet.id} className="flex flex-col">
            <CardHeader>
              <CardTitle>{pet.name}</CardTitle>
              <CardDescription>{pet.species}</CardDescription>
            </CardHeader>
            <CardContent className="flex-grow space-y-4">
              <Image
                src={pet.image}
                alt={pet.name}
                width={400}
                height={400}
                className="rounded-lg shadow-md w-full aspect-square object-cover"
                data-ai-hint={pet.dataAiHint}
              />
              <p className="text-muted-foreground text-sm">{pet.description}</p>
            </CardContent>
            <CardFooter>
              <Button asChild className="w-full">
                <Link href={`/pet/${pet.id}?name=${pet.name}&species=${pet.species}&element=${pet.element}`}>Adopt {pet.name}</Link>
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </main>
  );
}

    