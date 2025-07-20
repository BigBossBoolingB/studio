'use server';
/**
 * @fileOverview An AI flow for simulating a battle between two critters.
 *
 * - battle - A function that simulates the battle and returns the result.
 * - BattleInput - The input type for the battle function.
 * - BattleOutput - The return type for the battle function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const CritterSchema = z.object({
  name: z.string().describe("The critter's name."),
  species: z.string().describe('The species of the critter.'),
  level: z.number().describe("The critter's current level."),
  attributes: z.object({
    strength: z.number().describe("The critter's strength."),
    agility: z.number().describe("The critter's agility."),
    intelligence: z.number().describe("The critter's intelligence."),
    charisma: z.number().describe("The critter's charisma."),
  }),
});

const BattleInputSchema = z.object({
  player: CritterSchema,
  opponent: CritterSchema,
  environment: z
    .string()
    .describe('The environment where the battle takes place.'),
});
export type BattleInput = z.infer<typeof BattleInputSchema>;

const BattleOutputSchema = z.object({
  battleLog: z
    .string()
    .describe(
      'A dramatic, turn-by-turn narrative of the battle. It should describe attacks, dodges, and special moves based on the critters\' species and stats. The log should be 3-5 sentences long.'
    ),
  winner: z.enum(['player', 'opponent']).describe('The winner of the battle.'),
});
export type BattleOutput = z.infer<typeof BattleOutputSchema>;

export async function battle(input: BattleInput): Promise<BattleOutput> {
  return battleFlow(input);
}

const prompt = ai.definePrompt({
  name: 'battlePrompt',
  input: { schema: BattleInputSchema },
  output: { schema: BattleOutputSchema },
  model: 'googleai/gemini-1.5-flash-latest',
  prompt: `You are a battle commentator for a game called CritterCraft. Your job is to create an exciting, turn-by-turn narrative for a fight between two critters.

The battle is taking place in the following environment: {{{environment}}}. This environment may give an advantage or disadvantage to certain types of critters. For example, a "Flame Squirrel" would have an advantage in "Geothermal Vents", while a "Rock Golem" might be slower in a "Flooded Cavern".

The player's critter is:
- Name: {{{player.name}}}
- Species: {{{player.species}}}
- Level: {{{player.level}}}
- Stats: Str: {{{player.attributes.strength}}}, Agi: {{{player.attributes.agility}}}, Int: {{{player.attributes.intelligence}}}, Cha: {{{player.attributes.charisma}}}

The opponent's critter is:
- Name: {{{opponent.name}}}
- Species: {{{opponent.species}}}
- Level: {{{opponent.level}}}
- Stats: Str: {{{opponent.attributes.strength}}}, Agi: {{{opponent.attributes.agility}}}, Int: {{{opponent.attributes.intelligence}}}, Cha: {{{opponent.attributes.charisma}}}

1.  **Simulate the Battle**: Based on their levels, stats, and the environment, determine who would likely win. The critter with higher overall stats and level should have an advantage, but the environment can be a deciding factor. Strength should influence attack power, agility should influence dodging, intelligence could influence special tactics, and charisma could affect morale or cause distractions.
2.  **Write the Battle Log**: Create a short, dramatic, 3-5 sentence narrative of the fight. Describe the key moments, attacks, and how the environment played a role in the final move that decides the winner. Make it exciting and specific to the critters' species!
3.  **Declare the Winner**: Based on your simulation, declare either 'player' or 'opponent' as the winner.`,
});

const battleFlow = ai.defineFlow(
  {
    name: 'battleFlow',
    inputSchema: BattleInputSchema,
    outputSchema: BattleOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
