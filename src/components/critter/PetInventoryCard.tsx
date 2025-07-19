'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { InventoryItemType } from '@/app/pet/[id]/page';

interface PetInventoryCardProps {
  inventory: InventoryItemType[];
  onUseItem: (itemId: string) => void;
}

export function PetInventoryCard({ inventory, onUseItem }: PetInventoryCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Inventory</CardTitle>
        <CardDescription>Items you can use with your pet.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-2">
        {inventory.length > 0 ? (
          inventory.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between p-2 border rounded-lg"
            >
              <div className="flex items-center gap-2">
                <item.icon className="h-5 w-5 text-muted-foreground" />
                <span>{item.name}</span>
              </div>
              <Button size="sm" onClick={() => onUseItem(item.id)}>
                Use
              </Button>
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
