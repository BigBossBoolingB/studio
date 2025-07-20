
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
import { Sparkles, Loader, Dices, ImagePlus, Combine } from 'lucide-react';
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

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const petImg = new window.Image();
    petImg.src = originalPetImage.current || selectedPetImage;
    
    await new Promise(resolve => petImg.onload = resolve);

    canvas.width = petImg.width;
    canvas.height = petImg.height;

    ctx.drawImage(petImg, 0, 0);

    const logoImg = new window.Image();
    logoImg.src = selectedLogo;
    await new Promise(resolve => logoImg.onload = resolve);
    
    const logoSize = canvas.width * 0.25; // Logo will be 25% of the image width
    const margin = canvas.width * 0.05; // 5% margin

    let x, y = margin;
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
    originalPetImage.current = imgSrc;
    // If a logo is already selected, re-apply it
    if (selectedLogo && logoPosition !== 'none') {
        applyLogoToImage();
    }
  }


  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4 md:p-8">
      <Card className="w-full max-w-4xl">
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
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Pet Creation Side */}
            <div className="space-y-4">
                <CardTitle className="text-xl border-b pb-2">1. Design Your Pet</CardTitle>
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
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                    <Button type="button" className="w-full" disabled={isGeneratingPet || !canGeneratePet} onClick={() => handleGeneratePet()}>
                    {isGeneratingPet ? (
                        <Loader className="animate-spin mr-2" />
                    ) : (
                        <Sparkles className="mr-2" />
                    )}
                    Generate Pet Image ({MAX_PET_GENERATIONS - petGenerationCount} left)
                    </Button>
                    { generatedPetImages.length > 0 && (
                        <div className="space-y-2 pt-4">
                            <Label>Select Your Favorite Pet Image</Label>
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                                {generatedPetImages.map((imgSrc, index) => (
                                <div key={index} className="relative">
                                    <Image
                                        src={imgSrc}
                                        alt={`Generated Pet ${index + 1}`}
                                        width={200}
                                        height={200}
                                        className={`rounded-lg cursor-pointer w-full aspect-square object-cover transition-all ${originalPetImage.current === imgSrc ? 'ring-4 ring-primary ring-offset-2' : 'ring-2 ring-transparent'}`}
                                        onClick={() => handleSelectPetImage(imgSrc)}
                                        />
                                </div>
                                ))}
                            </div>
                        </div>
                    )}
            </div>

            {/* Logo Creation Side */}
            <div className="space-y-4">
                <CardTitle className="text-xl border-b pb-2">2. Add a Logo (Optional)</CardTitle>
                <div className="space-y-2">
                    <Label htmlFor="logo-description">Logo Description</Label>
                    <Input
                        id="logo-description"
                        placeholder="e.g., a fiery phoenix, a shield with a star"
                        value={logoDescription}
                        onChange={(e) => setLogoDescription(e.target.value)}
                        disabled={isLoading}
                    />
                </div>
                <Button type="button" className="w-full" disabled={isGeneratingLogo || !canGenerateLogo} onClick={() => handleGenerateLogo()}>
                    {isGeneratingLogo ? <Loader className="animate-spin mr-2" /> : <ImagePlus className="mr-2" />}
                    Generate Logo ({MAX_LOGO_GENERATIONS - logoGenerationCount} left)
                </Button>

                { generatedLogos.length > 0 && (
                    <div className="space-y-2 pt-4">
                        <Label>Select Your Logo</Label>
                        <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                            {generatedLogos.map((imgSrc, index) => (
                               <div key={index} className="relative">
                                 <Image
                                    src={imgSrc}
                                    alt={`Generated Logo ${index + 1}`}
                                    width={100}
                                    height={100}
                                    className={`rounded-lg cursor-pointer w-full aspect-square object-cover transition-all ${selectedLogo === imgSrc ? 'ring-4 ring-primary ring-offset-2' : 'ring-2 ring-transparent'}`}
                                    onClick={() => setSelectedLogo(imgSrc)}
                                    />
                               </div>
                            ))}
                        </div>
                    </div>
                 )}

                {selectedLogo && (
                    <div className="space-y-2 pt-4">
                        <Label>Logo Position</Label>
                         <RadioGroup value={logoPosition} onValueChange={setLogoPosition} className="flex gap-4">
                            <Label htmlFor="pos-none" className="flex items-center gap-2 cursor-pointer">
                                <RadioGroupItem value="none" id="pos-none"/>
                                None
                            </Label>
                             <Label htmlFor="pos-tl" className="flex items-center gap-2 cursor-pointer">
                                <RadioGroupItem value="top-left" id="pos-tl"/>
                                Top Left
                            </Label>
                             <Label htmlFor="pos-tr" className="flex items-center gap-2 cursor-pointer">
                                <RadioGroupItem value="top-right" id="pos-tr"/>
                                Top Right
                            </Label>
                        </RadioGroup>
                        <Button type="button" variant="outline" className="w-full" onClick={applyLogoToImage} disabled={!selectedPetImage}>
                            <Combine className="mr-2" />
                            Apply Logo
                        </Button>
                    </div>
                )}
            </div>

          </CardContent>
          <CardFooter className="flex-col gap-4 pt-6">
                <CardTitle className="text-xl border-b pb-2 w-full">3. Mint Your Critter</CardTitle>
                <div className="flex w-full items-center gap-4 p-4 border rounded-lg">
                    <div className="w-1/3">
                        <p className="text-sm font-bold mb-2">Final Image:</p>
                        {selectedPetImage ? (
                            <Image
                                src={selectedPetImage}
                                alt="Final Pet"
                                width={200}
                                height={200}
                                className="rounded-lg w-full aspect-square object-cover shadow-md"
                            />
                        ) : (
                            <div className="w-full aspect-square bg-muted rounded-lg flex items-center justify-center">
                                <p className="text-muted-foreground text-center text-sm">Select a pet image</p>
                            </div>
                        )}
                    </div>
                    <div className="w-2/3">
                        <Button type="button" onClick={handleMint} className="w-full" variant="secondary" disabled={!selectedPetImage || isLoading}>
                            Mint Your Pet
                        </Button>
                        <p className="text-xs text-muted-foreground mt-2">This will finalize your pet's appearance and create it in the world of CritterCraft!</p>
                    </div>
                </div>
          </CardFooter>
      </Card>
    </main>
  );
}

    