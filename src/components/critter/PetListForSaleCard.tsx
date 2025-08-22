
'use client';

import { useState } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ForSaleIcon } from '../icons/ForSaleIcon';

interface PetListForSaleCardProps {
  onListForSale: (price: number) => void;
  isForSale: boolean;
}

export function PetListForSaleCard({ onListForSale, isForSale }: PetListForSaleCardProps) {
  const [price, setPrice] = useState(0);

  const handleListClick = () => {
    if (price > 0) {
      onListForSale(price);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ForSaleIcon className="text-primary" />
          List for Sale
        </CardTitle>
        <CardDescription>
          List this pet on the marketplace for other users to buy.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {isForSale ? (
           <p className="text-center font-semibold text-green-400 p-4 bg-secondary rounded-lg">This pet is currently listed for sale.</p>
        ) : (
          <div className="space-y-2">
            <Label htmlFor="sale-price">Set Price (PTCN)</Label>
            <Input
              id="sale-price"
              type="number"
              placeholder="e.g., 1000"
              value={price > 0 ? price : ''}
              onChange={(e) => setPrice(Number(e.target.value))}
              disabled={isForSale}
            />
          </div>
        )}
      </CardContent>
      <CardFooter>
        <Button
          className="w-full"
          onClick={handleListClick}
          disabled={price <= 0 || isForSale}
        >
          {isForSale ? 'Listed' : 'List Pet for Sale'}
        </Button>
      </CardFooter>
    </Card>
  );
}

