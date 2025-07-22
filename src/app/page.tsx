
/**
 * @fileoverview The home page of the CritterCraft Companion App.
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
import { useBiconomy } from "@/hooks/useBiconomy";
import { PawPrint, Store, Vote, LogIn, LogOut } from "lucide-react";
import Link from "next/link";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";


export default function Home() {
  const { login, logout, isLoggedIn, userInfo, address } = useBiconomy();

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-8 md:p-24 space-y-8">
      <div className="absolute top-8 right-8">
          {isLoggedIn ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="flex items-center gap-2">
                   <Avatar className="h-6 w-6">
                        <AvatarImage src={userInfo?.avatar} />
                        <AvatarFallback>{userInfo?.name?.charAt(0) ?? 'U'}</AvatarFallback>
                    </Avatar>
                  {userInfo?.name}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>My Account</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="flex flex-col items-start gap-1">
                    <span className="text-xs text-muted-foreground">Address</span>
                    <span className="text-xs font-mono">{address}</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={logout}>
                  <LogOut className="mr-2" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button onClick={login}>
              <LogIn className="mr-2" />
              Login
            </Button>
          )}
      </div>

      <div className="text-center">
        <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl md:text-6xl">
          Welcome to CritterCraft Companion!
        </h1>
        <p className="mt-4 text-muted-foreground md:text-xl">
          Your AI-powered guide to developing your digital pets.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl w-full">
        {/* Sparky's Profile */}
        <Card className="flex flex-col">
          <CardHeader>
            <CardTitle>Your First Critter</CardTitle>
            <CardDescription>
              Meet Sparky, your new RoboDog. Let's see how he's doing.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex-grow">
            <p className="text-muted-foreground">
              View your critter's profile to check its status, manage its
              personality, and see its history.
            </p>
          </CardContent>
          <CardFooter>
            <Button asChild className="w-full">
              <Link href="/pet/1">View Sparky's Profile</Link>
            </Button>
          </CardFooter>
        </Card>

        {/* Create a New Pet */}
        <Card className="flex flex-col">
          <CardHeader>
            <CardTitle>Create a New Pet</CardTitle>
            <CardDescription>
              Mint a brand new Critter and start your journey.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex-grow">
            <p className="text-muted-foreground">
              Choose a species and a name to bring your new companion to life.
              What will you create?
            </p>
          </CardContent>
          <CardFooter>
            <Button asChild className="w-full" variant="secondary">
              <Link href="/pet/create">Create a New Pet</Link>
            </Button>
          </CardFooter>
        </Card>

        {/* Adopt a Pet */}
        <Card className="flex flex-col">
          <CardHeader>
            <CardTitle>Adopt a Pet</CardTitle>
            <CardDescription>
              Give a lonely critter a new home.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex-grow">
            <p className="text-muted-foreground">
              Browse the adoption center to find a companion who is waiting for a loving owner.
            </p>
          </CardContent>
          <CardFooter>
            <Button asChild className="w-full" variant="outline">
               <Link href="/pet/adopt">
                <PawPrint className="mr-2" />
                Visit Adoption Center
              </Link>
            </Button>
          </CardFooter>
        </Card>
      </div>
       <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-4xl">
        <Card>
          <CardHeader>
            <CardTitle>Item Shop</CardTitle>
            <CardDescription>
              Buy food, toys, and other essentials for your critters.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
             Use your earned PetCoin (PTCN) to purchase items that will help your pet grow and thrive.
            </p>
          </CardContent>
          <CardFooter>
            <Button asChild className="w-full">
              <Link href="/shop/item-shop">
                <Store className="mr-2" />
                Go to Item Shop
              </Link>
            </Button>
          </CardFooter>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Ecosystem Governance</CardTitle>
            <CardDescription>
              Participate in the decision-making process of the CritterCraft ecosystem.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              Your voice matters. Vote on proposals, view the treasury, and see what the council is working on.
            </p>
          </CardContent>
          <CardFooter>
            <Button asChild className="w-full">
              <Link href="/governance">
                <Vote className="mr-2" />
                Go to Governance Portal
              </Link>
            </Button>
          </CardFooter>
        </Card>
      </div>
    </main>
  );
}
