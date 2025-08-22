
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
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { generatePetImage } from '@/ai/flows/generate-pet-image-flow';
import { Loader } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import Image from 'next/image';
import { generateSlug } from 'random-word-slugs';
import { GenerateIcon } from '@/components/icons/GenerateIcon';
import { RandomizeIcon } from '@/components/icons/RandomizeIcon';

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
  // Form state
  const [name, setName] = useState('');
  const [species, setSpecies] = useState('');
  const [element, setElement] = useState('');
  const [description, setDescription] = useState('');
  const [logoDescription, setLogoDescription] = useState('');
  const [logoPosition, setLogoPosition] = useState<'none' | 'top-left' | 'top-right'>('none');

  // Generation state
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImages, setGeneratedImages] = useState<string[]>([]);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [generationCount, setGenerationCount] = useState(0);

  const handleGenerate = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!name || !species || !element || !description) {
      toast({
        variant: 'destructive',
        title: 'Missing fields',
        description: 'Please fill out all pet details to generate an image.',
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

    setIsGenerating(true);
    setSelectedImage(null); // Clear previous selection

    try {
      const fullDescription = `${description}, a ${species} with a ${element} elemental affinity.`;
      const result = await generatePetImage({
        description: fullDescription,
        logoDescription: logoDescription || undefined,
        logoPosition: logoPosition,
      });
      setGeneratedImages((prev) => [...prev, result.imageDataUri]);
      setGenerationCount((prev) => prev + 1);
      setSelectedImage(result.imageDataUri); // Auto-select the newly generated image
    } catch (error) {
      console.error('Error generating pet image:', error);
      toast({
        variant: 'destructive',
        title: 'Image Generation Failed',
        description: 'Could not create the pet image. Please try again.',
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleMint = () => {
    if (!selectedImage) {
        toast({
            variant: 'destructive',
            title: 'No Image Selected',
            description: 'Please generate and select an image to mint.',
        });
        return;
    }
    const newPetId = Date.now().toString();
    // Store the selected image in session storage to be picked up by the profile page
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
    <main className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <header className="mb-6">
        <h1 className="text-4xl font-bold tracking-tighter">Create a New Critter</h1>
        <p className="text-muted-foreground">
          Use AI to design and mint your unique digital companion.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">

        {/* Form Section */}
        <div className="lg:col-span-2 space-y-6">
          <form onSubmit={handleGenerate}>
            <Card className="glowing-border">
                <CardHeader>
                    <CardTitle>1. Design Your Pet</CardTitle>
                    <CardDescription>
                        Fill in the details for the base creature.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                     <div className="space-y-2">
                        <Label htmlFor="name">Name</Label>
                        <Input id="name" placeholder="e.g., Sparky, Luna, Moss" value={name} onChange={(e) => setName(e.target.value)} required disabled={isGenerating}/>
                    </div>
                     <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="species">Species</Label>
                            <Select onValueChange={setSpecies} value={species} required disabled={isGenerating}>
                                <SelectTrigger id="species"><SelectValue placeholder="Select..." /></SelectTrigger>
                                <SelectContent>{speciesOptions.map((opt) => (<SelectItem key={opt} value={opt}>{opt}</SelectItem>))}</SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="element">Element</Label>
                            <Select onValueChange={setElement} value={element} required disabled={isGenerating}>
                                <SelectTrigger id="element"><SelectValue placeholder="Select..." /></SelectTrigger>
                                <SelectContent>{elementOptions.map((opt) => (<SelectItem key={opt} value={opt}>{opt}</SelectItem>))}</SelectContent>
                            </Select>
                        </div>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="description">Description Prompt</Label>
                        <Textarea id="description" placeholder="A fluffy red panda with a tiny wizard hat..." value={description} onChange={(e) => setDescription(e.target.value)} required disabled={isGenerating} rows={3}/>
                    </div>
                </CardContent>
            </Card>

             <Card className="glowing-border">
                <CardHeader>
                    <CardTitle>2. Add a Custom Logo (Optional)</CardTitle>
                    <CardDescription>Add a unique symbol to your pet's design.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="logo-description">Logo Prompt</Label>
                        <Input id="logo-description" placeholder="e.g., a fiery phoenix, a glowing gear" value={logoDescription} onChange={(e) => setLogoDescription(e.target.value)} disabled={isGenerating}/>
                    </div>
                     <div className="space-y-2">
                        <Label>Logo Position</Label>
                        <RadioGroup value={logoPosition} onValueChange={(v) => setLogoPosition(v as any)} className="flex gap-4" disabled={isGenerating}>
                            <Label htmlFor="pos-none" className="flex items-center gap-2 cursor-pointer"><RadioGroupItem value="none" id="pos-none"/> None</Label>
                            <Label htmlFor="pos-tl" className="flex items-center gap-2 cursor-pointer"><RadioGroupItem value="top-left" id="pos-tl"/> Top Left</Label>
                            <Label htmlFor="pos-tr" className="flex items-center gap-2 cursor-pointer"><RadioGroupItem value="top-right" id="pos-tr"/> Top Right</Label>
                        </RadioGroup>
                    </div>
                </CardContent>
                 <CardFooter className="flex gap-2">
                    <Button type="submit" className="w-full" disabled={isGenerating || !canGenerate}>
                        {isGenerating ? <Loader className="animate-spin" /> : <GenerateIcon />}
                        Generate Image ({MAX_GENERATIONS - generationCount} left)
                    </Button>
                    <Button type="button" variant="outline" onClick={handleRandomize} disabled={isGenerating}>
                        <RandomizeIcon/>
                    </Button>
                </CardFooter>
            </Card>
          </form>
        </div>

        {/* Preview Section */}
        <div className="lg:col-span-3">
             <Card className="sticky top-8 glowing-border">
                <CardHeader>
                    <CardTitle>3. Preview and Mint</CardTitle>
                    <CardDescription>Select your favorite generation and mint your new critter!</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="space-y-4">
                        <Label className="text-center block">Final Preview</Label>
                        {selectedImage ? (
                            <Image src={selectedImage} alt="Final Pet" width={500} height={500} className="rounded-lg w-full aspect-square object-cover shadow-md mx-auto" />
                        ) : (
                            <div className="w-full aspect-square bg-muted rounded-lg flex items-center justify-center">
                                <p className="text-muted-foreground text-center text-sm p-4">{isGenerating ? 'Generating...' : 'Your generated pet image will appear here.'}</p>
                            </div>
                        )}
                    </div>
                     <div className="space-y-4">
                        <Label>Generation History</Label>
                        {generatedImages.length > 0 ? (
                            <div className="grid grid-cols-3 md:grid-cols-5 gap-2">
                                {generatedImages.map((imgSrc, index) => (
                                    <Image key={index} src={imgSrc} alt={`Generated Pet ${index + 1}`} width={100} height={100}
                                        className={`rounded-lg cursor-pointer w-full aspect-square object-cover transition-all ${selectedImage === imgSrc ? 'ring-4 ring-primary ring-offset-background ring-offset-2' : 'ring-2 ring-transparent hover:ring-primary'}`}
                                        onClick={() => setSelectedImage(imgSrc)}
                                    />
                                ))}
                            </div>
                        ) : (
                             <div className="aspect-video bg-muted rounded-lg flex items-center justify-center col-span-2">
                                <p className="text-muted-foreground text-center text-sm p-4">Your generation history is empty.</p>
                            </div>
                        )}
                    </div>
                </CardContent>
                <CardFooter>
                    <Button type="button" onClick={handleMint} className="w-full" size="lg" disabled={!selectedImage || isGenerating}>
                        Mint Your Pet
                    </Button>
                </CardFooter>
            </Card>
        </div>
      </div>
    </main>
  );
}
