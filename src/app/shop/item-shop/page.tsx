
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
import { useToast } from '@/hooks/use-toast';
import Image from 'next/image';
import { ItemShopIcon } from '@/components/icons/ItemShopIcon';

const shopItems = [
  {
    id: 'food_1',
    name: 'Basic Kibble',
    description: 'A simple, nutritious meal for any pet. Restores 15 Hunger.',
    price: 10,
    image: 'https://storage.googleapis.com/genkit-assets/critter-forge/item-kibble.png',
    dataAiHint: 'dog food',
  },
  {
    id: 'food_2',
    name: 'Premium Battery Pack',
    description: 'High-energy pack for robotic pets. Restores 30 Hunger.',
    price: 25,
    image: 'https://storage.googleapis.com/genkit-assets/critter-forge/item-battery.png',
    dataAiHint: 'battery pack',
  },
  {
    id: 'toy_1',
    name: 'Rubber Ball',
    description: 'A classic toy for a game of fetch. Boosts Happiness by 20.',
    price: 15,
    image: 'https://storage.googleapis.com/genkit-assets/critter-forge/item-ball.png',
    dataAiHint: 'red ball',
  },
  {
    id: 'grooming_1',
    name: 'Grooming Kit',
    description: 'Keeps your pet looking sharp and clean. Improves Hygiene by 25.',
    price: 20,
    image: 'https://storage.googleapis.com/genkit-assets/critter-forge/item-grooming-kit.png',
    dataAiHint: 'grooming kit',
  },
   {
    id: 'social_1',
    name: 'Social Pass',
    description: 'Grants access to the pet park. Fulfills Social need by 30.',
    price: 30,
    image: 'https://storage.googleapis.com/genkit-assets/critter-forge/item-social-pass.png',
    dataAiHint: 'ticket pass',
  },
];

export default function ItemShopPage() {
    const { toast } = useToast();

    const handleBuyItem = (itemName: string) => {
        // In a real app, this would deduct PTCN from the user's balance
        // and add the item to their inventory via a blockchain extrinsic.
        toast({
            title: "Purchase Successful!",
            description: `You bought 1 x ${itemName}. It has been added to your inventory.`,
        });
    }

  return (
    <main className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <header className="w-full max-w-7xl flex justify-between items-center mb-8">
        <div className="text-left">
            <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl">
            Item Shop
            </h1>
            <p className="mt-2 text-muted-foreground md:text-xl">
            Stock up on essentials for your critters.
            </p>
        </div>
      </header>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 w-full max-w-7xl">
        {shopItems.map((item) => (
          <Card key={item.id} className="flex flex-col glowing-border-hover shimmer">
            <CardHeader>
              <CardTitle>{item.name}</CardTitle>
            </CardHeader>
            <CardContent className="flex-grow space-y-4">
               <div className="bg-muted/50 rounded-lg p-4 aspect-square flex items-center justify-center">
                 <Image
                      src={item.image}
                      alt={item.name}
                      width={150}
                      height={150}
                      className="object-contain"
                      data-ai-hint={item.dataAiHint}
                  />
               </div>
              <p className="text-muted-foreground text-sm">{item.description}</p>
            </CardContent>
            <CardFooter className="flex-col items-start gap-4">
              <p className="font-bold text-xl">{item.price} PTCN</p>
              <Button className="w-full" onClick={() => handleBuyItem(item.name)}>
                <ItemShopIcon className="mr-2" />
                Buy Now
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </main>
  );
}
