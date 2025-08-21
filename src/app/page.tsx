
'use client';

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import Link from "next/link";
import Image from 'next/image';
import { PetIcon } from "@/components/icons/PetIcon";
import { CreatePetIcon } from "@/components/icons/CreatePetIcon";
import { AdoptPetIcon } from "@/components/icons/AdoptPetIcon";
import { ItemShopIcon } from "@/components/icons/ItemShopIcon";
import { GovernanceIcon } from "@/components/icons/GovernanceIcon";
import { JobsIcon } from "@/components/icons/JobsIcon";

export default function Home() {

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="text-center mb-12">
        <h1 className="text-5xl font-bold tracking-tighter sm:text-6xl md:text-7xl bg-clip-text text-transparent bg-gradient-to-r from-primary via-accent to-primary">
          CritterForge
        </h1>
        <p className="mt-4 text-muted-foreground md:text-xl">
          Your AI-powered guide to the digital pet universe.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl w-full mx-auto">
        {/* Sparky's Profile - Main Feature */}
        <Card className="flex flex-col md:col-span-2 glowing-border-hover shimmer">
          <CardHeader>
             <CardTitle className="flex items-center gap-3 text-2xl">
                <PetIcon className="text-primary"/>
                Meet Your First Critter
            </CardTitle>
            <CardDescription>
              Sparky is waiting for you. Check his status, train him, or just hang out.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex-grow">
            <div className="bg-secondary rounded-lg p-4 h-full flex items-center justify-center">
                 <Image src="https://storage.googleapis.com/genkit-assets/critter-forge/sparky_v3_unbg.png" alt="Sparky" width={300} height={300} className="object-contain" data-ai-hint="robot dog"/>
            </div>
          </CardContent>
          <CardFooter>
            <Button asChild className="w-full" size="lg">
              <Link href="/pet/1">View Sparky's Profile</Link>
            </Button>
          </CardFooter>
        </Card>

        {/* Side actions */}
        <div className="space-y-6">
            <Card className="flex flex-col h-full glowing-border-hover">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <CreatePetIcon />
                    New Critter
                </CardTitle>
                <CardDescription>
                  Expand your collection by creating or adopting a new companion.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex-grow flex flex-col justify-end space-y-4">
                 <Button asChild className="w-full" variant="secondary">
                  <Link href="/pet/create">Create a New Pet</Link>
                </Button>
                <Button asChild className="w-full" variant="outline">
                   <Link href="/pet/adopt">
                    <AdoptPetIcon />
                    Visit Adoption Center
                  </Link>
                </Button>
              </CardContent>
            </Card>
        </div>
      </div>
       <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-6xl mx-auto">
         <Card className="glowing-border-hover">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
                <ItemShopIcon />
                Item Shop
            </CardTitle>
            <CardDescription>
              Buy food, toys, and other essentials for your critters.
            </CardDescription>
          </CardHeader>
          <CardFooter>
            <Button asChild className="w-full" variant="outline">
              <Link href="/shop/item-shop">
                Go to Item Shop
              </Link>
            </Button>
          </CardFooter>
        </Card>
        <Card className="glowing-border-hover">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
                <JobsIcon />
                My Shop
            </CardTitle>
            <CardDescription>
              Manage your own shop and sell pets or items to other users.
            </CardDescription>
          </CardHeader>
          <CardFooter>
            <Button asChild className="w-full" variant="outline">
              <Link href="/shop">
                Go to My Shop
              </Link>
            </Button>
          </CardFooter>
        </Card>
        <Card className="glowing-border-hover">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
                <GovernanceIcon />
                Governance
            </CardTitle>
            <CardDescription>
              Participate in the decision-making process of the ecosystem.
            </CardDescription>
          </CardHeader>
          <CardFooter>
            <Button asChild className="w-full" variant="outline">
              <Link href="/governance">
                Go to Governance Portal
              </Link>
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
