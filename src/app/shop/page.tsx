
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
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Home, Edit, ListPlus, Package, Check } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

// Mock Data for a user's shop
const MOCK_SHOP_DATA = {
  name: "Sparky's Emporium",
  description: 'Your one-stop shop for rare and wonderful digital curiosities!',
  status: 'Open',
  listings: [
    {
      id: 'listing_1',
      itemName: 'Brave RoboDog NFT',
      price: '1500 PTCN',
      type: 'Pet NFT',
    },
    {
      id: 'listing_2',
      itemName: 'Premium Battery Pack',
      price: '50 PTCN',
      type: 'Item',
    },
  ],
};

export default function ShopPage() {
  const [shopName, setShopName] = useState(MOCK_SHOP_DATA.name);
  const [shopDescription, setShopDescription] = useState(MOCK_SHOP_DATA.description);
  const [isEditing, setIsEditing] = useState(false);

  const handleSaveChanges = () => {
    // In a real app, this would submit to the blockchain
    setIsEditing(false);
  };


  return (
    <main className="container mx-auto p-4 md:p-8 lg:p-12">
      <header className="mb-8 flex flex-col sm:flex-row justify-between items-start gap-4">
        <div>
           {isEditing ? (
              <div className="space-y-2">
                <Label htmlFor="shopName">Shop Name</Label>
                <Input id="shopName" value={shopName} onChange={(e) => setShopName(e.target.value)} className="text-4xl font-bold p-6 h-auto" />
              </div>
            ) : (
              <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl">
                {shopName}
              </h1>
            )}
             {isEditing ? (
              <div className="space-y-2 mt-4">
                <Label htmlFor="shopDescription">Shop Description</Label>
                <Textarea id="shopDescription" value={shopDescription} onChange={(e) => setShopDescription(e.target.value)} />
              </div>
            ) : (
              <p className="mt-2 text-muted-foreground md:text-xl">
                {shopDescription}
              </p>
            )}
        </div>
        <div className="flex gap-2">
            <Button asChild variant="outline">
                <Link href="/">
                    <Home className="mr-2" />
                    Back to Home
                </Link>
            </Button>
            {isEditing ? (
                <Button onClick={handleSaveChanges}>
                    <Check className="mr-2"/>
                    Save Changes
                </Button>
            ) : (
                <Button variant="secondary" onClick={() => setIsEditing(true)}>
                    <Edit className="mr-2"/>
                    Edit Shop
                </Button>
            )}
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="text-primary" />
                Current Listings
              </CardTitle>
              <CardDescription>
                These are the items currently for sale in your shop.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {MOCK_SHOP_DATA.listings.map((listing) => (
                <div key={listing.id} className="border p-4 rounded-lg flex justify-between items-center">
                    <div>
                        <h3 className="font-bold text-lg">{listing.itemName}</h3>
                        <p className="text-sm text-muted-foreground">Type: {listing.type}</p>
                    </div>
                    <div className="text-right">
                        <p className="font-semibold text-lg">{listing.price}</p>
                        <Button variant="outline" size="sm" className="mt-1" disabled>
                            Manage
                        </Button>
                    </div>
                </div>
              ))}
               {MOCK_SHOP_DATA.listings.length === 0 && (
                <p className="text-muted-foreground text-center py-8">
                    You have no items listed for sale.
                </p>
              )}
            </CardContent>
            <CardFooter>
              <Button className="w-full" disabled>
                <ListPlus className="mr-2" />
                Add New Listing
              </Button>
            </CardFooter>
          </Card>
        </div>
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>Shop Stats</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                    <div className="flex justify-between">
                        <span className="text-muted-foreground">Total Sales:</span>
                        <span className="font-bold">0</span>
                    </div>
                     <div className="flex justify-between">
                        <span className="text-muted-foreground">Total Revenue:</span>
                        <span className="font-bold">0 PTCN</span>
                    </div>
                     <div className="flex justify-between">
                        <span className="text-muted-foreground">Reputation:</span>
                        <span className="font-bold">Newbie</span>
                    </div>
                </CardContent>
            </Card>
        </div>
      </div>
    </main>
  );
}
