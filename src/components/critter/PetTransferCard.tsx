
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
import { GiftIcon } from '../icons/GiftIcon';

interface PetTransferCardProps {
  onTransfer: (recipientAddress: string) => void;
  isTransferred: boolean;
}

export function PetTransferCard({ onTransfer, isTransferred }: PetTransferCardProps) {
  const [recipient, setRecipient] = useState('');

  const handleTransferClick = () => {
    onTransfer(recipient);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <GiftIcon className="text-primary" />
          Gift Pet
        </CardTitle>
        <CardDescription>
          Send this pet to another owner as a gift. This action is irreversible.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          <Label htmlFor="recipient-address">Recipient Address</Label>
          <Input
            id="recipient-address"
            placeholder="0x..."
            value={recipient}
            onChange={(e) => setRecipient(e.target.value)}
            disabled={isTransferred}
          />
        </div>
      </CardContent>
      <CardFooter>
        <Button
          className="w-full"
          onClick={handleTransferClick}
          disabled={!recipient || isTransferred}
        >
          {isTransferred ? 'Gifted' : 'Transfer Pet'}
        </Button>
      </CardFooter>
    </Card>
  );
}
