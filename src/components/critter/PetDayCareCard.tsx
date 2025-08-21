
'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { LogIn, LogOut } from 'lucide-react';
import { PetType, DayCareServiceType as DayCareServiceTypeImport } from '@/context/PetContext';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import { DayCareIcon } from '../icons/DayCareIcon';

export const MOCK_SERVICES = [
    {
        id: 'service_1',
        name: 'Cozy Corner Rest Stop',
        operator: '5Grwva...utQY',
        specialty: 'Energy Restoration',
        fee: '5 PTCN / hour',
    },
    {
        id: 'service_2',
        name: 'Happy Paws Playgroup',
        operator: '5FHne...WF2n',
        specialty: 'Happiness & Social Boost',
        fee: '8 PTCN / hour',
    }
];

export type DayCareServiceType = typeof MOCK_SERVICES[0];

interface PetDayCareCardProps {
  pet: PetType;
  isBoarded: boolean;
  onEnroll: (service: DayCareServiceType) => void;
  onRetrieve: () => void;
}

export function PetDayCareCard({
  pet,
  isBoarded,
  onEnroll,
  onRetrieve,
}: PetDayCareCardProps) {
  const [selectedService, setSelectedService] = useState<DayCareServiceType | null>(null);

  if (isBoarded) {
    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <DayCareIcon className="text-primary" />
                    Pet Day Care
                </CardTitle>
                <CardDescription>
                    Your pet is currently resting and having fun at the day care.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <div className="text-center p-4 bg-secondary rounded-lg">
                    <p className="text-lg font-semibold">{pet.name} is checked in.</p>
                    <p className="text-sm text-muted-foreground">They'll gain passive benefits and might have some interesting experiences. You'll get a report when you retrieve them.</p>
                </div>
            </CardContent>
            <CardFooter>
                <Button className="w-full" onClick={onRetrieve}>
                    <LogOut className="mr-2" />
                    Retrieve {pet.name}
                </Button>
            </CardFooter>
        </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <DayCareIcon className="text-primary" />
          Pet Day Care
        </CardTitle>
        <CardDescription>
          Enroll your pet in a Day Care to receive passive benefits over time.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <h4 className="font-semibold text-center">Choose a Service</h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {MOCK_SERVICES.map((service) => (
            <div
              key={service.id}
              onClick={() => setSelectedService(service)}
              className={cn(
                'p-3 border-2 rounded-lg cursor-pointer transition-all text-center',
                selectedService?.id === service.id
                  ? 'border-primary bg-primary/10'
                  : 'border-transparent hover:border-primary/50'
              )}
            >
              <p className="font-bold">{service.name}</p>
              <p className="text-sm text-muted-foreground">
                <span className="font-semibold">Specialty:</span> {service.specialty}
              </p>
               <p className="text-sm text-muted-foreground">
                <span className="font-semibold">Fee:</span> {service.fee}
              </p>
            </div>
          ))}
        </div>
      </CardContent>
      <CardFooter>
        <Button className="w-full" disabled={!selectedService} onClick={() => selectedService && onEnroll(selectedService)}>
            <LogIn className="mr-2" />
            Enroll {pet.name}
        </Button>
      </CardFooter>
    </Card>
  );
}
