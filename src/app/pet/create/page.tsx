
'use client';

import { useState, useRef } from 'react';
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
import { generateLogo } from '@/ai/flows/generate-logo-flow';
import { Sparkles, Loader, Dices, ImagePlus, Combine, Home } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import Image from 'next/image';
import { generateSlug } from 'random-word-slugs';
import Link from 'next/link';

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
const MAX_PET_GENERATIONS = 5;
const MAX_LOGO_GENERATIONS = 5;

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
  // Pet state
  const [name, setName] = useState('');
  const [species, setSpecies] = useState('');
  const [element, setElement] = useState('');
  const [description, setDescription] = useState('');
  const [isGeneratingPet, setIsGeneratingPet] = useState(false);
  const [generatedPetImages, setGeneratedPetImages] = useState<string[]>([]);
  const [selectedPetImage, setSelectedPetImage] = useState<string | null>(null);
  const [petGenerationCount, setPetGenerationCount] = useState(0);
  const originalPetImage = useRef<string | null>(null);

  // Logo state
  const [logoDescription, setLogoDescription] = useState('');
  const [isGeneratingLogo, setIsGeneratingLogo] = useState(false);
  const [generatedLogos, setGeneratedLogos] = useState<string[]>([]);
  const [selectedLogo, setSelectedLogo] = useState<string | null>(null);
  const [logoGenerationCount, setLogoGenerationCount] = useState(0);
  const [logoPosition, setLogoPosition] = useState('none');

  const handleGeneratePet = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!name || !species || !element || !description) {
      toast({
        variant: 'destructive',
        title: 'Missing fields',
        description: 'Please fill out all pet fields to generate your pet.',
      });
      return;
    }
    if (petGenerationCount >= MAX_PET_GENERATIONS) {
      toast({
        variant: 'destructive',
        title: 'Max generations reached',
        description: `You can only generate up to ${MAX_PET_GENERATIONS} pet images.`,
      });
      return;
    }

    setIsGeneratingPet(true);

    try {
      const fullDescription = `${description}, a ${species} with a ${element} elemental affinity.`;
      const result = await generatePetImage({ description: fullDescription });
      setGeneratedPetImages((prev) => [...prev, result.imageDataUri]);
      setPetGenerationCount((prev) => prev + 1);
    } catch (error) {
      console.error('Error generating pet image:', error);
      toast({
        variant: 'destructive',
        title: 'Image Generation Failed',
        description: 'Could not create the pet image. Please try again.',
      });
    } finally {
      setIsGeneratingPet(false);
    }
  };

  const handleGenerateLogo = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!logoDescription) {
        toast({ variant: 'destructive', title: 'Missing logo description' });
        return;
    }
    if (logoGenerationCount >= MAX_LOGO_GENERATIONS) {
        toast({ variant: 'destructive', title: 'Max logo generations reached' });
        return;
    }
    setIsGeneratingLogo(true);
    try {
        const result = await generateLogo({ description: logoDescription });
        setGeneratedLogos(prev => [...prev, result.imageDataUri]);
        setLogoGenerationCount(prev => prev + 1);
    } catch (error) {
        console.error('Error generating logo:', error);
        toast({ variant: 'destructive', title: 'Logo Generation Failed' });
    } finally {
        setIsGeneratingLogo(false);
    }
  }

  const applyLogoToImage = async () => {
    if (!selectedPetImage || !selectedLogo || logoPosition === 'none') {
        // If "No Logo" is selected, revert to the original image
        if (originalPetImage.current) {
            setSelectedPetImage(originalPetImage.current);
        }
        return;
    }

    // Ensure we start from the original image before applying a logo
    const baseImageSrc = originalPetImage.current || selectedPetImage;

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const petImg = new window.Image();
    petImg.src = baseImageSrc;
    
    await new Promise(resolve => petImg.onload = resolve);

    canvas.width = petImg.width;
    canvas.height = petImg.height;

    ctx.drawImage(petImg, 0, 0);

    const logoImg = new window.Image();
    logoImg.src = selectedLogo;
    await new Promise(resolve => logoImg.onload = resolve);
    
    const logoSize = canvas.width * 0.25; // Logo will be 25% of the image width
    const margin = canvas.width * 0.05; // 5% margin

    let x = margin, y = margin;
    if (logoPosition === 'top-left') {
        x = margin;
    } else { // top-right
        x = canvas.width - logoSize - margin;
    }

    ctx.drawImage(logoImg, x, y, logoSize, logoSize);
    setSelectedPetImage(canvas.toDataURL('image/png'));
    toast({ title: "Logo applied!" });
  }


  const handleMint = () => {
    if (!selectedPetImage) {
        toast({
            variant: 'destructive',
            title: 'No Image Selected',
            description: 'Please select an image to mint.',
        });
        return;
    }
    const newPetId = Date.now().toString();
    // Use the composite image for minting
    sessionStorage.setItem(`petImage_${newPetId}`, selectedPetImage);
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
    setGeneratedPetImages([]);
    setSelectedPetImage(null);
    setPetGenerationCount(0);
  }

  const canGeneratePet = petGenerationCount < MAX_PET_GENERATIONS;
  const canGenerateLogo = logoGenerationCount < MAX_LOGO_GENERATIONS;
  const isLoading = isGeneratingPet || isGeneratingLogo;

  const handleSelectPetImage = (imgSrc: string) => {
    setSelectedPetImage(imgSrc);
    originalPetImage.current = imgSrc; // Store the clean version
    // Reset logo application state
    setSelectedLogo(null);
    setLogoPosition('none');
  }


  return (
    <main className="container mx-auto p-4 md:p-8">
      <header className="mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-4xl font-bold tracking-tighter">Create a New Critter</h1>
          <p className="text-muted-foreground">
            Use AI to design and mint your unique digital companion.
          </p>
        </div>
         <Button asChild variant="outline">
            <Link href="/">
                <Home className="mr-2" />
                Back to Home
            </Link>
        </Button>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">

        {/* Form Section */}
        <div className="lg:col-span-2 space-y-6">
            <Card className="glowing-border">
                <CardHeader>
                    <CardTitle>1. Design Your Pet</CardTitle>
                    <CardDescription>
                        Fill in the details and our AI will generate image options.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                     <div className="space-y-2">
                        <Label htmlFor="name">Name</Label>
                        <Input id="name" placeholder="e.g., Sparky, Luna, Moss" value={name} onChange={(e) => setName(e.target.value)} required disabled={isLoading}/>
                    </div>
                     <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="species">Species</Label>
                            <Select onValueChange={setSpecies} value={species} required disabled={isLoading}>
                                <SelectTrigger id="species"><SelectValue placeholder="Select..." /></SelectTrigger>
                                <SelectContent>{speciesOptions.map((opt) => (<SelectItem key={opt} value={opt}>{opt}</SelectItem>))}</SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="element">Element</Label>
                            <Select onValueChange={setElement} value={element} required disabled={isLoading}>
                                <SelectTrigger id="element"><SelectValue placeholder="Select..." /></SelectTrigger>
                                <SelectContent>{elementOptions.map((opt) => (<SelectItem key={opt} value={opt}>{opt}</SelectItem>))}</SelectContent>
                            </Select>
                        </div>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="description">Description Prompt</Label>
                        <Textarea id="description" placeholder="A fluffy red panda with a tiny wizard hat..." value={description} onChange={(e) => setDescription(e.target.value)} required disabled={isLoading} rows={3}/>
                    </div>
                </CardContent>
                <CardFooter className="flex gap-2">
                     <Button type="button" className="w-full" disabled={isGeneratingPet || !canGeneratePet} onClick={() => handleGeneratePet()}>
                        {isGeneratingPet ? <Loader className="animate-spin" /> : <Sparkles />}
                        Generate Pet ({MAX_PET_GENERATIONS - petGenerationCount} left)
                    </Button>
                    <Button type="button" variant="outline" onClick={handleRandomize} disabled={isLoading}>
                        <Dices/>
                    </Button>
                </CardFooter>
            </Card>
            
             <Card className="glowing-border">
                <CardHeader>
                    <CardTitle>2. Add a Logo</CardTitle>
                    <CardDescription>Optionally generate and apply a logo to your pet.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="logo-description">Logo Description</Label>
                        <Input id="logo-description" placeholder="e.g., a fiery phoenix" value={logoDescription} onChange={(e) => setLogoDescription(e.target.value)} disabled={isLoading}/>
                    </div>
                    {selectedLogo && selectedPetImage && (
                        <div className="space-y-2">
                            <Label>Logo Position</Label>
                            <RadioGroup value={logoPosition} onValueChange={setLogoPosition} className="flex gap-4">
                                <Label htmlFor="pos-none" className="flex items-center gap-2 cursor-pointer"><RadioGroupItem value="none" id="pos-none"/> None</Label>
                                <Label htmlFor="pos-tl" className="flex items-center gap-2 cursor-pointer"><RadioGroupItem value="top-left" id="pos-tl"/> Top Left</Label>
                                <Label htmlFor="pos-tr" className="flex items-center gap-2 cursor-pointer"><RadioGroupItem value="top-right" id="pos-tr"/> Top Right</Label>
                            </RadioGroup>
                        </div>
                    )}
                </CardContent>
                 <CardFooter className="flex gap-2">
                    <Button type="button" className="w-full" disabled={isGeneratingLogo || !canGenerateLogo} onClick={() => handleGenerateLogo()}>
                        {isGeneratingLogo ? <Loader className="animate-spin" /> : <ImagePlus />}
                        Generate Logo ({MAX_LOGO_GENERATIONS - logoGenerationCount} left)
                    </Button>
                     <Button type="button" variant="outline" onClick={applyLogoToImage} disabled={!selectedPetImage || !selectedLogo}>
                        <Combine />
                        Apply
                    </Button>
                </CardFooter>
            </Card>

        </div>

        {/* Preview Section */}
        <div className="lg:col-span-3">
             <Card className="sticky top-8">
                <CardHeader>
                    <CardTitle>3. Preview and Mint</CardTitle>
                    <CardDescription>Select your favorite generations and mint your new critter!</CardDescription>
                </CardHeader>
                <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                        <Label>Pet Image Options</Label>
                        {generatedPetImages.length > 0 ? (
                            <div className="grid grid-cols-2 gap-4">
                                {generatedPetImages.map((imgSrc, index) => (
                                    <Image key={index} src={imgSrc} alt={`Generated Pet ${index + 1}`} width={200} height={200}
                                        className={`rounded-lg cursor-pointer w-full aspect-square object-cover transition-all ${originalPetImage.current === imgSrc ? 'ring-4 ring-primary ring-offset-2' : 'ring-2 ring-transparent'}`}
                                        onClick={() => handleSelectPetImage(imgSrc)}
                                    />
                                ))}
                            </div>
                        ) : (
                             <div className="aspect-square bg-muted rounded-lg flex items-center justify-center col-span-2">
                                <p className="text-muted-foreground text-center text-sm p-4">Your generated pet images will appear here.</p>
                            </div>
                        )}
                         <Label>Logo Options</Label>
                         {generatedLogos.length > 0 ? (
                            <div className="grid grid-cols-4 gap-2">
                                {generatedLogos.map((imgSrc, index) => (
                                    <Image key={index} src={imgSrc} alt={`Generated Logo ${index + 1}`} width={100} height={100}
                                        className={`rounded-lg cursor-pointer w-full aspect-square object-cover transition-all ${selectedLogo === imgSrc ? 'ring-4 ring-primary ring-offset-2' : 'ring-2 ring-transparent'}`}
                                        onClick={() => setSelectedLogo(imgSrc)}
                                    />
                                ))}
                            </div>
                         ) : (
                              <div className="aspect-video bg-muted rounded-lg flex items-center justify-center col-span-4">
                                <p className="text-muted-foreground text-center text-sm p-4">Your generated logos will appear here.</p>
                            </div>
                         )}
                    </div>

                    <div className="space-y-4">
                        <Label className="text-center block">Final Preview</Label>
                        {selectedPetImage ? (
                            <Image src={selectedPetImage} alt="Final Pet" width={400} height={400} className="rounded-lg w-full aspect-square object-cover shadow-md" />
                        ) : (
                            <div className="w-full aspect-square bg-muted rounded-lg flex items-center justify-center">
                                <p className="text-muted-foreground text-center text-sm p-4">Select a pet image to see a preview.</p>
                            </div>
                        )}
                    </div>

                </CardContent>
                <CardFooter>
                    <Button type="button" onClick={handleMint} className="w-full" size="lg" disabled={!selectedPetImage || isLoading}>
                        Mint Your Pet
                    </Button>
                </CardFooter>
            </Card>
        </div>

      </div>
    </main>
  );
}
