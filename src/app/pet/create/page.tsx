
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
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { generatePetImage } from '@/ai/flows/generate-pet-image-flow';
import { Sparkles, Loader } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const speciesOptions = [
  'RoboDog',
  'PixelCat',
  'Flame Squirrel',
  'Cloud Cat',
  'Rock Frog',
  'Flower Sprite',
];
const elementOptions = ['Tech', 'Fire', 'Water', 'Nature', 'Light', 'Shadow'];

export default function CreatePetPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [name, setName] = useState('');
  const [species, setSpecies] = useState('');
  const [element, setElement] = useState('');
  const [description, setDescription] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !species || !element || !description) {
      toast({
        variant: 'destructive',
        title: 'Missing fields',
        description: 'Please fill out all fields to create your pet.',
      });
      return;
    }

    setIsLoading(true);

    try {
      // Combine the structured and unstructured data for a better prompt
      const fullDescription = `${description}, a ${species} with a ${element} elemental affinity.`;
      
      const result = await generatePetImage({ description: fullDescription });

      // We'll use sessionStorage to pass the image data URI to the next page.
      const newPetId = Date.now().toString(); // Simple unique ID for demo
      sessionStorage.setItem(`petImage_${newPetId}`, result.imageDataUri);

      // We pass name and species via query params.
      const query = new URLSearchParams({ name, species, element }).toString();
      router.push(`/pet/${newPetId}?${query}`);

    } catch (error) {
      console.error('Error generating pet image:', error);
      toast({
        variant: 'destructive',
        title: 'Image Generation Failed',
        description: 'Could not create the pet image. Please try again.',
      });
      setIsLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-8 md:p-24">
      <Card className="w-full max-w-lg">
        <form onSubmit={handleSubmit}>
          <CardHeader>
            <CardTitle>Create a New Critter</CardTitle>
            <CardDescription>
              Describe your new companion and our AI will bring it to life!
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                placeholder="e.g., Sparky, Luna, Moss"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                disabled={isLoading}
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="species">Species</Label>
                <Select onValueChange={setSpecies} value={species} required disabled={isLoading}>
                  <SelectTrigger id="species">
                    <SelectValue placeholder="Select a species..." />
                  </SelectTrigger>
                  <SelectContent>
                    {speciesOptions.map((opt) => (
                      <SelectItem key={opt} value={opt}>
                        {opt}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="element">Elemental Affinity</Label>
                <Select onValueChange={setElement} value={element} required disabled={isLoading}>
                  <SelectTrigger id="element">
                    <SelectValue placeholder="Select an element..." />
                  </SelectTrigger>
                  <SelectContent>
                    {elementOptions.map((opt) => (
                      <SelectItem key={opt} value={opt}>
                        {opt}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                placeholder="e.g., A fluffy red panda with a tiny wizard hat, a cybernetic cat with glowing blue stripes, a small rock that is also a frog..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
                disabled={isLoading}
                rows={3}
              />
            </div>
          </CardContent>
          <CardFooter>
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader className="animate-spin mr-2 h-4 w-4" />
                  Generating Your Pet...
                </>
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
