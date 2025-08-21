
'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { InventoryItemType } from '@/context/PetContext';
import Image from 'next/image';
import { InventoryIcon } from '../icons/InventoryIcon';

interface PetInventoryCardProps {
  inventory: InventoryItemType[];
}

export function PetInventoryCard({ inventory }: PetInventoryCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <InventoryIcon className="text-primary"/>
          Inventory
        </CardTitle>
        <CardDescription>Items you can use with your pet.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-2">
        {inventory.length > 0 ? (
          inventory.map((item) => (
            <div
              key={`${item.id}-${Math.random()}`} // Use a more unique key if items can be duplicated
              className="flex items-center justify-between p-2 border rounded-lg"
            >
              <div className="flex items-center gap-2">
                <Image src={item.image} alt={item.name} width={24} height={24} className="object-contain"/>
                <span>{item.name}</span>
              </div>
            </div>
          ))
        ) : (
          <p className="text-sm text-muted-foreground text-center p-4">
            No items in inventory.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
