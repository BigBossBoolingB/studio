
/**
 * @fileoverview The home page of the CritterForge Companion App.
 * This page serves as the main entry point for users, providing navigation to the
 * core features of the application such as viewing and creating pets, visiting the
 * item shop, and participating in governance.
 */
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
import { PawPrint, Store, Vote, Bot, PlusCircle, ShoppingCart } from "lucide-react";
import Link from "next/link";

export default function Home() {

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-8 md:p-12 space-y-12">
      <div className="text-center">
        <h1 className="text-5xl font-bold tracking-tighter sm:text-6xl md:text-7xl">
          CritterForge
        </h1>
        <p className="mt-4 text-muted-foreground md:text-xl">
          Your AI-powered guide to the digital pet universe.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl w-full">
        {/* Sparky's Profile - Main Feature */}
        <Card className="flex flex-col md:col-span-2 glowing-border-hover">
          <CardHeader>
             <CardTitle className="flex items-center gap-2 text-2xl">
                <Bot className="text-primary"/>
                Meet Your First Critter
            </CardTitle>
            <CardDescription>
              Sparky is waiting for you. Check his status, train him, or just hang out.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex-grow">
            <div className="bg-secondary rounded-lg p-4 h-full flex items-center justify-center">
                 <p className="text-center text-muted-foreground">
                    This is your main companion. Your journey starts here.
                 </p>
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
                    <PlusCircle />
                    New Critter
                </CardTitle>
                <CardDescription>
                  Expand your collection.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex-grow flex flex-col justify-end space-y-4">
                 <Button asChild className="w-full" variant="secondary">
                  <Link href="/pet/create">Create a New Pet</Link>
                </Button>
                <Button asChild className="w-full" variant="outline">
                   <Link href="/pet/adopt">
                    <PawPrint />
                    Visit Adoption Center
                  </Link>
                </Button>
              </CardContent>
            </Card>
        </div>
      </div>
       <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-6xl">
        <Card className="glowing-border-hover">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
                <ShoppingCart/>
                Item Shop
            </CardTitle>
            <CardDescription>
              Buy food, toys, and other essentials for your critters.
            </CardDescription>
          </CardHeader>
          <CardFooter>
            <Button asChild className="w-full" variant="outline">
              <Link href="/shop/item-shop">
                <Store />
                Go to Item Shop
              </Link>
            </Button>
          </CardFooter>
        </Card>
        <Card className="glowing-border-hover">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
                <Vote />
                Governance
            </CardTitle>
            <CardDescription>
              Participate in the decision-making process of the ecosystem.
            </CardDescription>
          </CardHeader>
          <CardFooter>
            <Button asChild className="w-full" variant="outline">
              <Link href="/governance">
                <Vote />
                Go to Governance Portal
              </Link>
            </Button>
          </CardFooter>
        </Card>
      </div>
    </main>
  );
}
