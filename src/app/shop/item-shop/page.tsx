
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
import { Home, ShoppingCart } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

const shopItems = [
  {
    id: 'food_1',
    name: 'Basic Kibble',
    description: 'A simple, nutritious meal for any pet. Restores 15 Hunger.',
    price: 10,
    image: 'https://storage.googleapis.com/genkit-assets/critter-forge/item-kibble.png',
  },
  {
    id: 'food_2',
    name: 'Premium Battery Pack',
    description: 'High-energy pack for robotic pets. Restores 30 Hunger.',
    price: 25,
    image: 'https://storage.googleapis.com/genkit-assets/critter-forge/item-battery.png',
  },
  {
    id: 'toy_1',
    name: 'Rubber Ball',
    description: 'A classic toy for a game of fetch. Boosts Happiness by 20.',
    price: 15,
    image: 'https://storage.googleapis.com/genkit-assets/critter-forge/item-ball.png',
  },
  {
    id: 'grooming_1',
    name: 'Grooming Kit',
    description: 'Keeps your pet looking sharp and clean. Improves Hygiene by 25.',
    price: 20,
    image: 'https://storage.googleapis.com/genkit-assets/critter-forge/item-grooming-kit.png',
  },
   {
    id: 'social_1',
    name: 'Social Pass',
    description: 'Grants access to the pet park. Fulfills Social need by 30.',
    price: 30,
    image: 'https://storage.googleapis.com/genkit-assets/critter-forge/item-social-pass.png',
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
    <main className="flex min-h-screen flex-col items-center p-8 md:p-12">
      <header className="w-full max-w-7xl flex justify-between items-center mb-8">
        <div className="text-left">
            <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl">
            Item Shop
            </h1>
            <p className="mt-2 text-muted-foreground md:text-xl">
            Stock up on essentials for your critters.
            </p>
        </div>
        <Button asChild variant="outline">
          <Link href="/">
            <Home className="mr-2" />
            Back to Home
          </Link>
        </Button>
      </header>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 w-full max-w-7xl">
        {shopItems.map((item) => (
          <Card key={item.id} className="flex flex-col">
            <CardHeader>
              <CardTitle>{item.name}</CardTitle>
            </CardHeader>
            <CardContent className="flex-grow space-y-4">
               <Image
                    src={item.image}
                    alt={item.name}
                    width={200}
                    height={200}
                    className="rounded-lg shadow-md w-full aspect-square object-contain"
                />
              <p className="text-muted-foreground text-sm">{item.description}</p>
            </CardContent>
            <CardFooter className="flex-col items-start gap-4">
              <p className="font-bold text-xl">{item.price} PTCN</p>
              <Button className="w-full" onClick={() => handleBuyItem(item.name)}>
                <ShoppingCart className="mr-2" />
                Buy Now
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </main>
  );
}

    