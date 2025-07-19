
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
import { Sparkles, Loader, Dices } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import Image from 'next/image';
import { generateSlug } from 'random-word-slugs';

const speciesOptions = [
  'RoboDog',
  'PixelCat',
  'Flame Squirrel',
  'Cloud Cat',
  'Rock Frog',
  'Flower Sprite',
  'Electric Eel',
  'Clockwork Mouse',
];
const elementOptions = ['Tech', 'Fire', 'Water', 'Nature', 'Light', 'Shadow'];
const MAX_GENERATIONS = 5;

const randomDescriptions = [
    'A fluffy red panda with a tiny wizard hat',
    'A cybernetic cat with glowing blue stripes',
    'A small rock that is also a frog',
    'A mischievous ghost that loves to play pranks',
    'A majestic lion with a mane made of fire',
    'A wise old owl with spectacles',
]

export default function CreatePetPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [name, setName] = useState('');
  const [species, setSpecies] = useState('');
  const [element, setElement] = useState('');
  const [description, setDescription] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [generatedImages, setGeneratedImages] = useState<string[]>([]);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [generationCount, setGenerationCount] = useState(0);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !species || !element || !description) {
      toast({
        variant: 'destructive',
        title: 'Missing fields',
        description: 'Please fill out all fields to generate your pet.',
      });
      return;
    }
    if (generationCount >= MAX_GENERATIONS) {
      toast({
        variant: 'destructive',
        title: 'Max generations reached',
        description: `You can only generate up to ${MAX_GENERATIONS} images.`,
      });
      return;
    }

    setIsLoading(true);

    try {
      const fullDescription = `${description}, a ${species} with a ${element} elemental affinity.`;
      const result = await generatePetImage({ description: fullDescription });
      setGeneratedImages((prev) => [...prev, result.imageDataUri]);
      setGenerationCount((prev) => prev + 1);
    } catch (error) {
      console.error('Error generating pet image:', error);
      toast({
        variant: 'destructive',
        title: 'Image Generation Failed',
        description: 'Could not create the pet image. Please try again.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleMint = () => {
    if (!selectedImage) {
        toast({
            variant: 'destructive',
            title: 'No Image Selected',
            description: 'Please select an image to mint.',
        });
        return;
    }
    const newPetId = Date.now().toString();
    sessionStorage.setItem(`petImage_${newPetId}`, selectedImage);
    const query = new URLSearchParams({ name, species, element }).toString();
    router.push(`/pet/${newPetId}?${query}`);
  }

  const handleRandomize = () => {
    const randomSpecies = speciesOptions[Math.floor(Math.random() * speciesOptions.length)];
    const randomElement = elementOptions[Math.floor(Math.random() * elementOptions.length)];
    const randomName = generateSlug(2, { format: 'title' });
    const randomDesc = randomDescriptions[Math.floor(Math.random() * randomDescriptions.length)];

    setName(randomName);
    setSpecies(randomSpecies);
    setElement(randomElement);
    setDescription(randomDesc);
    setGeneratedImages([]);
    setSelectedImage(null);
    setGenerationCount(0);
  }

  const canGenerate = generationCount < MAX_GENERATIONS;

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4 md:p-8">
      <Card className="w-full max-w-2xl">
        <form onSubmit={handleGenerate}>
          <CardHeader>
            <div className="flex justify-between items-start">
                <div>
                    <CardTitle>Create a New Critter</CardTitle>
                    <CardDescription>
                    Describe your new companion and our AI will bring it to life!
                    </CardDescription>
                </div>
                <Button type="button" variant="outline" onClick={handleRandomize} disabled={isLoading}>
                    <Dices className="mr-2"/>
                    Feeling Lucky?
                </Button>
            </div>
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
             { generatedImages.length > 0 && (
                <div className="space-y-2 pt-4">
                    <Label>Select Your Favorite Image</Label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
                        {generatedImages.map((imgSrc, index) => (
                           <div key={index} className="relative">
                             <Image
                                src={imgSrc}
                                alt={`Generated Pet ${index + 1}`}
                                width={200}
                                height={200}
                                className={`rounded-lg cursor-pointer w-full aspect-square object-cover transition-all ${selectedImage === imgSrc ? 'ring-4 ring-primary ring-offset-2' : 'ring-2 ring-transparent'}`}
                                onClick={() => setSelectedImage(imgSrc)}
                                />
                           </div>
                        ))}
                    </div>
                </div>
             )}
          </CardContent>
          <CardFooter className="flex-col gap-4">
            <Button type="submit" className="w-full" disabled={isLoading || !canGenerate}>
              {isLoading ? (
                <>
                  <Loader className="animate-spin mr-2 h-4 w-4" />
                  Generating Image...
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 h-4 w-4" />
                  Generate Image ({MAX_GENERATIONS - generationCount} left)
                </>
              )}
            </Button>
            {generatedImages.length > 0 && (
                 <Button type="button" onClick={handleMint} className="w-full" variant="secondary" disabled={!selectedImage || isLoading}>
                    Mint Your Pet
                </Button>
            )}
          </CardFooter>
        </form>
      </Card>
    </main>
  );
}
