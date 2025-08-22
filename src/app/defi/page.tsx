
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
import { useToast } from '@/hooks/use-toast';
import { Coins, PiggyBank, Dices, ArrowLeftRight, Minus, Plus } from 'lucide-react';
import { useState } from 'react';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"
import { Separator } from '@/components/ui/separator';

export default function DefiPage() {
  const { toast } = useToast();
  const [stakeAmount, setStakeAmount] = useState('');
  const [bondAmount, setBondAmount] = useState('');
  const [wager, setWager] = useState(10);

  const handleStake = () => {
    if (!stakeAmount || Number(stakeAmount) <= 0) {
      toast({ variant: 'destructive', title: 'Invalid Amount', description: 'Please enter a valid amount to stake.' });
      return;
    }
    toast({ title: 'Stake Successful', description: `You have staked ${stakeAmount} PTCN.` });
    setStakeAmount('');
  };
  
  const handleFlip = (choice: 'heads' | 'tails') => {
    const result = Math.random() < 0.5 ? 'heads' : 'tails';
    if (choice === result) {
        toast({ title: 'You Won!', description: `The coin landed on ${result}. You won ${wager * 2} PTCN!` });
    } else {
        toast({ variant: 'destructive', title: 'You Lost!', description: `The coin landed on ${result}. You lost ${wager} PTCN.` });
    }
  };

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <header className="mb-8">
        <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl">
          DeFi Hub
        </h1>
        <p className="mt-2 text-muted-foreground md:text-xl">
          Put your PetCoin (PTCN) to work. High risk, high reward.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Liquidity Pool */}
        <Card className="lg:col-span-2 glowing-border-hover">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Coins className="text-primary" />
              Liquidity Pools
            </CardTitle>
            <CardDescription>
              Provide liquidity to earn trading fees and rewards.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="stake" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="stake">Stake</TabsTrigger>
                <TabsTrigger value="unstake">Unstake</TabsTrigger>
              </TabsList>
              <TabsContent value="stake" className="space-y-4 pt-4">
                 <div className="flex items-center justify-between p-4 rounded-lg bg-secondary">
                    <div className="font-bold text-lg">PTCN / ETH Pool</div>
                    <div className="text-right">
                        <div className="font-semibold">APR: 24.5%</div>
                        <div className="text-xs text-muted-foreground">Vol (24h): 1.2M PTCN</div>
                    </div>
                </div>
                <div className="space-y-2">
                    <Label htmlFor="stake-amount">Amount to Stake (PTCN)</Label>
                    <Input id="stake-amount" type="number" placeholder="1000" value={stakeAmount} onChange={(e) => setStakeAmount(e.target.value)} />
                </div>
              </TabsContent>
               <TabsContent value="unstake">
                 <div className="text-center p-8 text-muted-foreground">
                    Conceptual: UI for withdrawing your staked tokens would go here.
                 </div>
              </TabsContent>
            </Tabs>
          </CardContent>
          <CardFooter>
            <Button className="w-full" onClick={handleStake}>
                <ArrowLeftRight className="mr-2"/>
                Provide Liquidity
            </Button>
          </CardFooter>
        </Card>

        {/* Bonds */}
        <div className="space-y-6">
          <Card className="glowing-border-hover">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <PiggyBank className="text-primary" />
                CritterBonds
              </CardTitle>
              <CardDescription>Lock PTCN for a fixed term to earn yield.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="space-y-2">
                    <Label htmlFor="bond-amount">Amount to Bond (PTCN)</Label>
                    <Input id="bond-amount" type="number" placeholder="500" value={bondAmount} onChange={(e) => setBondAmount(e.target.value)}/>
                </div>
                <div className="p-3 rounded-lg border bg-card-foreground/5 space-y-2">
                    <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Term Length:</span>
                        <span className="font-semibold">90 Days</span>
                    </div>
                    <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">APY:</span>
                        <span className="font-semibold text-green-400">8%</span>
                    </div>
                     <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Matures On:</span>
                        <span className="font-semibold">2024-10-15</span>
                    </div>
                </div>
            </CardContent>
            <CardFooter>
                 <Button variant="secondary" className="w-full" disabled>Purchase Bond (Conceptual)</Button>
            </CardFooter>
          </Card>
        </div>

         {/* Casino */}
        <Card className="lg:col-span-3 glowing-border-hover">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Dices className="text-primary" />
              Wagmi Casino
            </CardTitle>
            <CardDescription>Feeling lucky? Test your fate. House always wins (eventually).</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <h3 className="text-xl font-bold text-center">Coin Flip</h3>
            <div className="flex flex-col items-center gap-4">
                <div className="text-4xl font-bold text-primary tracking-tighter">{wager.toLocaleString()} PTCN</div>
                <div className="flex items-center gap-4">
                    <Button variant="outline" size="icon" onClick={() => setWager(w => Math.max(1, w - 10))}><Minus/></Button>
                    <Input type="range" min="1" max="100" step="1" value={wager} onChange={(e) => setWager(Number(e.target.value))} className="w-64"/>
                    <Button variant="outline" size="icon" onClick={() => setWager(w => Math.min(100, w + 10))}><Plus/></Button>
                </div>
                <p className="text-sm text-muted-foreground">You are wagering {wager} PTCN. Potential payout: {wager * 2} PTCN.</p>
            </div>
            <Separator />
            <div className="flex justify-center gap-4">
                <Button size="lg" className="w-40" onClick={() => handleFlip('heads')}>Heads</Button>
                <Button size="lg" className="w-40" onClick={() => handleFlip('tails')} variant="secondary">Tails</Button>
            </div>
          </CardContent>
        </Card>

      </div>
    </div>
  );
}
