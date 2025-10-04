
'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Landmark, Users, Vote, ExternalLink, ThumbsUp, Rocket, Trophy } from 'lucide-react';
import { useEffect, useState } from 'react';
import { AegisStatus } from '@/components/governance/AegisStatus';

// Mock Data based on the conceptual outline
const MOCK_REFERENDA = [
  {
    id: 42,
    title: 'Proposal: Reduce Marketplace Fee to 1.5%',
    proposer: '5GrwvaEF5zXb26...CpCNoHGKutQY',
    endTime: 'in 3 days',
    status: 'active',
    tally: { yes: 1250000, no: 300000, turnout: 15.5 },
  },
  {
    id: 41,
    title: 'Proposal: Fund Community Art Contest Season 2',
    proposer: '5FHneW46x...Z2XQ9Y2WF2n',
    endTime: 'ended 2 days ago',
    status: 'passed',
    tally: { yes: 2100000, no: 150000, turnout: 22.5 },
  },
];

// MOCK_COUNCIL_MEMBERS is now MOCK_VALIDATORS, representing top performers
const MOCK_VALIDATORS = [
    { address: '5GrwvaEF5zXb26...CpCNoHGKutQY', name: 'Alice', reputationScore: 9850, isTopValidator: true },
    { address: '5FHneW46x...Z2XQ9Y2WF2n', name: 'Bob', reputationScore: 9500, isTopValidator: true },
    { address: '5FLSigC9H...K5p2M5rnbP', name: 'Charlie', reputationScore: 9200, isTopValidator: true },
    { address: '5DAAnrj7V...LSw2d5i1G', name: 'Dave', reputationScore: 8800, isTopValidator: false },
    { address: '5G9fT3bY8...c5b3kM4d2F', name: 'Eve', reputationScore: 8500, isTopValidator: false },
    { address: '5C4hrfjw...a1s2d3f4g5H', name: 'Frank', reputationScore: 8100, isTopValidator: false },
    { address: '5HY2B7t5...z9x8c7v6b5N', name: 'Grace', reputationScore: 7800, isTopValidator: false },
]

const MOCK_TREASURY_PROPOSALS = [
    { id: 12, purpose: 'Fund development of pallet-guilds', amount: '50,000 PTCN', status: 'Under Council Consideration' },
    { id: 11, purpose: 'Q3 Marketing Budget', amount: '25,000 PTCN', status: 'Approved, Pending Payout' },
]

const MOCK_TREASURY_BALANCE = 1234567;
const MOCK_CROWDLOAN_GOAL = 1000000;
const MOCK_CROWDLOAN_CONTRIBUTED = 450000;


export default function GovernancePage() {
    const [crowdloanProgress, setCrowdloanProgress] = useState(0);

    useEffect(() => {
        // Simulate crowdloan progress
        const progress = (MOCK_CROWDLOAN_CONTRIBUTED / MOCK_CROWDLOAN_GOAL) * 100;
        const timer = setTimeout(() => setCrowdloanProgress(progress), 500);
        return () => clearTimeout(timer);
    }, []);

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <header className="mb-8">
          <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl">
            Governance Portal
          </h1>
          <p className="mt-2 text-muted-foreground md:text-xl">
            Shape the future of the CritterForge ecosystem.
          </p>
      </header>

      <div className="mb-8">
        <AegisStatus />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        <div className="lg:col-span-2">
          <Card className="glowing-border-hover">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Vote className="text-primary" />
                  Public Referenda
                </CardTitle>
                <CardDescription>
                  Vote on proposals submitted by the community. Your vote matters!
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                  {MOCK_REFERENDA.map(ref => (
                      <div key={ref.id} className="border p-4 rounded-lg space-y-3 bg-card-foreground/5">
                          <div className="flex justify-between items-start">
                              <h3 className="font-bold text-lg">{ref.title}</h3>
                              <Badge variant={ref.status === 'active' ? 'default' : 'secondary'}>{ref.status}</Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">Proposed by: {ref.proposer}</p>
                          <div className="space-y-1">
                              <div className="flex justify-between text-sm font-medium">
                                  <span>Yes: {ref.tally.yes.toLocaleString()} PTCN</span>
                                  <span>No: {ref.tally.no.toLocaleString()} PTCN</span>
                              </div>
                              <Progress value={(ref.tally.yes / (ref.tally.yes + ref.tally.no)) * 100} />
                              <p className="text-xs text-muted-foreground text-right">Turnout: {ref.tally.turnout}%</p>
                          </div>
                          <div className="flex items-center justify-between pt-2">
                            <p className="text-sm text-muted-foreground">Voting ends {ref.endTime}</p>
                              {ref.status === 'active' && (
                                  <div className="flex gap-2">
                                      <Button variant="outline" size="sm">Vote NO</Button>
                                      <Button size="sm">Vote YES</Button>
                                  </div>
                              )}
                          </div>
                      </div>
                  ))}
              </CardContent>
              <CardFooter className="border-t pt-4 mt-4">
                  <Button variant="secondary" disabled>Submit New Proposal (Conceptual)</Button>
              </CardFooter>
            </Card>
        </div>

        <div className="space-y-6">
          <Card className="glowing-border-hover">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="text-primary" />
                Network Validators & Council
              </CardTitle>
              <CardDescription>Top validators are automatically elected to the council based on on-chain reputation.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
                {MOCK_VALIDATORS.map(validator => (
                    <div key={validator.address} className="flex items-center justify-between text-sm p-2 bg-muted/50 rounded-md">
                        <div className="flex items-center gap-2">
                           {validator.isTopValidator && <Trophy className="h-4 w-4 text-yellow-400" />}
                           <span className="font-mono">{validator.name}</span>
                           <span className="text-muted-foreground truncate hidden sm:inline-block">{validator.address}</span>
                        </div>
                        <div className="font-semibold text-right">
                           {validator.reputationScore.toLocaleString()}
                           <span className="text-xs text-muted-foreground ml-1">RP</span>
                        </div>
                    </div>
                ))}
            </CardContent>
            <CardFooter className="border-t pt-4 mt-4">
                 <Button variant="outline" size="sm" className="w-full" disabled>
                    View Council Motions <ExternalLink className="ml-2"/>
                </Button>
            </CardFooter>
          </Card>
          
          <Card className="glowing-border-hover">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Rocket className="text-primary" />
                  Parachain Crowdloan
                </CardTitle>
                <CardDescription>Help ForgeChain secure a spot on the main network!</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  By contributing PTCN to the crowdloan, you help the project lease a parachain slot, enabling better performance and interoperability.
                </p>
                <div className="space-y-2">
                  <Progress value={crowdloanProgress} />
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>{MOCK_CROWDLOAN_CONTRIBUTED.toLocaleString()} / {MOCK_CROWDLOAN_GOAL.toLocaleString()} PTCN</span>
                    <span>{crowdloanProgress.toFixed(1)}%</span>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="mt-4">
                <Button className="w-full" disabled>Contribute PTCN</Button>
              </CardFooter>
          </Card>

        </div>

        <div className="space-y-6">
           <Card className="glowing-border-hover">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Landmark className="text-primary" />
                Ecosystem Treasury
              </CardTitle>
              <CardDescription>Community-owned funds for ecosystem growth.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="text-center p-4 bg-secondary rounded-lg">
                    <p className="text-sm text-secondary-foreground">Current Balance</p>
                    <p className="text-3xl font-bold">{MOCK_TREASURY_BALANCE.toLocaleString()} PTCN</p>
                </div>
                <div>
                    <h4 className="font-semibold mb-2">Spending Proposals</h4>
                    <div className="space-y-2">
                        {MOCK_TREASURY_PROPOSALS.map(prop => (
                            <div key={prop.id} className="text-sm p-2 border rounded-lg bg-card-foreground/5">
                                <p className="font-semibold">{prop.purpose}</p>
                                <p className="text-muted-foreground">{prop.amount}</p>

                                <div className="flex justify-between items-center mt-1">
                                    <Badge variant="outline">{prop.status}</Badge>
                                    <Button variant="ghost" size="sm" disabled><ThumbsUp className="mr-1"/>Endorse</Button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </CardContent>
            <CardFooter className="border-t pt-4 mt-4">
                 <Button variant="secondary" className="w-full" disabled>Submit Treasury Proposal (Conceptual)</Button>
            </CardFooter>
          </Card>

        </div>
      </div>
    </div>
  );
}
