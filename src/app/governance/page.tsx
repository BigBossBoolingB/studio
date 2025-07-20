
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
import { Home, Landmark, Users, Vote, ExternalLink, ThumbsUp, Rocket } from 'lucide-react';
import Link from 'next/link';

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

const MOCK_COUNCIL_MEMBERS = [
    { address: '5GrwvaEF5zXb26...CpCNoHGKutQY', name: 'Alice' },
    { address: '5FHneW46x...Z2XQ9Y2WF2n', name: 'Bob' },
    { address: '5FLSigC9H...K5p2M5rnbP', name: 'Charlie' },
    { address: '5DAAnrj7V...LSw2d5i1G', name: 'Dave' },
    { address: '5G9fT3bY8...c5b3kM4d2F', name: 'Eve' },
    { address: '5C4hrfjw...a1s2d3f4g5H', name: 'Frank' },
    { address: '5HY2B7t5...z9x8c7v6b5N', name: 'Grace' },
]

const MOCK_TREASURY_PROPOSALS = [
    { id: 12, purpose: 'Fund development of pallet-guilds', amount: '50,000 PTCN', status: 'Under Council Consideration' },
    { id: 11, purpose: 'Q3 Marketing Budget', amount: '25,000 PTCN', status: 'Approved, Pending Payout' },
]


export default function GovernancePage() {
  return (
    <main className="container mx-auto p-4 md:p-8 lg:p-12">
      <header className="mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl">
            Governance Portal
          </h1>
          <p className="mt-2 text-muted-foreground md:text-xl">
            Shape the future of the CritterCraft ecosystem.
          </p>
        </div>
        <Button asChild variant="outline">
          <Link href="/">
            <Home className="mr-2" />
            Back to Home
          </Link>
        </Button>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        <div className="lg:col-span-2">
          <Card>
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
                      <div key={ref.id} className="border p-4 rounded-lg space-y-3">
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
              <CardFooter className="border-t pt-4">
                  <Button variant="secondary" disabled>Submit New Proposal (Conceptual)</Button>
              </CardFooter>
            </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="text-primary" />
                CritterCraft Council
              </CardTitle>
              <CardDescription>The elected body that helps guide the ecosystem.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
                {MOCK_COUNCIL_MEMBERS.map(member => (
                    <div key={member.address} className="flex items-center justify-between text-sm p-2 bg-muted/50 rounded-md">
                        <span className="font-mono">{member.name}</span>
                        <span className="text-muted-foreground truncate">{member.address}</span>
                    </div>
                ))}
            </CardContent>
            <CardFooter className="border-t pt-4">
                 <Button variant="outline" size="sm" className="w-full" disabled>
                    View Council Motions <ExternalLink className="ml-2"/>
                </Button>
            </CardFooter>
          </Card>
          
          <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Rocket className="text-primary" />
                  Parachain Crowdloan
                </CardTitle>
                <CardDescription>Help CritterChain secure a spot on the main network!</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  By contributing PTCN to the crowdloan, you help the project lease a parachain slot, enabling better performance and interoperability.
                </p>
                <div className="space-y-2">
                  <Progress value={45} />
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>450,000 / 1,000,000 PTCN</span>
                    <span>45%</span>
                  </div>
                </div>
              </CardContent>
              <CardFooter>
                <Button className="w-full" disabled>Contribute PTCN</Button>
              </CardFooter>
          </Card>

        </div>

        <div className="space-y-6">
           <Card>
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
                    <p className="text-3xl font-bold">1,234,567 PTCN</p>
                </div>
                <div>
                    <h4 className="font-semibold mb-2">Spending Proposals</h4>
                    <div className="space-y-2">
                        {MOCK_TREASURY_PROPOSALS.map(prop => (
                            <div key={prop.id} className="text-sm p-2 border rounded-lg">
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
            <CardFooter className="border-t pt-4">
                 <Button variant="secondary" className="w-full" disabled>Submit Treasury Proposal (Conceptual)</Button>
            </CardFooter>
          </Card>

        </div>
      </div>
    </main>
  );
}
