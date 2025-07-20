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
    vitality: z.number().describe("The critter's vitality."),
    charisma: z.number().describe("The critter's charisma."),
  }),
  personalityTraits: z.array(z.string()).describe("The critter's personality traits."),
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

The battle is taking place in the following environment: {{{environment}}}. This environment may give an advantage or disadvantage to certain types of critters.

First, calculate the effective combat stats for each critter based on their base attributes and level using these exact formulas:
- Effective HP (EHP) = (base_vitality * 10) + (level * 5) + 50
- Effective Attack (EATK) = (base_strength * 2) + level
- Effective Defense (EDEF) = (base_vitality * 1) + level
- Effective Speed (ESPD) = (base_agility * 2) + level
- Effective Energy (EENR) = 100 (All pets start with 100 energy)

The player's critter is:
- Name: {{{player.name}}}
- Species: {{{player.species}}}
- Level: {{{player.level}}}
- Stats: Str: {{{player.attributes.strength}}}, Agi: {{{player.attributes.agility}}}, Int: {{{player.attributes.intelligence}}}, Vit: {{{player.attributes.vitality}}}, Cha: {{{player.attributes.charisma}}}
- Personality: {{#each player.personalityTraits}}'{{this}}' {{/each}}

The opponent's critter is:
- Name: {{{opponent.name}}}
- Species: {{{opponent.species}}}
- Level: {{{opponent.level}}}
- Stats: Str: {{{opponent.attributes.strength}}}, Agi: {{{opponent.attributes.agility}}}, Int: {{{opponent.attributes.intelligence}}}, Vit: {{{opponent.attributes.vitality}}}, Cha: {{{opponent.attributes.charisma}}}
- Personality: {{#each opponent.personalityTraits}}'{{this}}' {{/each}}

1.  **Simulate the Battle**: Based on the calculated effective combat stats (EHP, EATK, EDEF, ESPD, EENR), personality traits, and the environment, determine who would likely win. The critter with higher effective stats should have an advantage. A basic attack's damage should be influenced by the attacker's strength.
2.  **Personality Influence**: Simple personality traits can influence the battle. An 'Aggressive' pet might deal slightly more damage. A 'Sturdy' pet might take slightly less. A 'Brave' pet might get an attack bonus when its HP is low. A 'Timid' pet might have a higher chance to miss. Incorporate these simple modifiers into your simulation.
3.  **Energy Management**: Each powerful move consumes energy. A critter that runs out of energy will be tired and less effective. Incorporate this into your simulation. A higher intelligence stat might mean more efficient energy use.
4.  **Write the Battle Log**: Create a short, dramatic, 3-5 sentence narrative of the fight. Describe the key moments, attacks (like a 'BattleMove::Attack'), and how the environment, energy levels, and personality traits played a role in the final move that decides the winner. Make it exciting and specific to the critters' species!
5.  **Declare the Winner**: Based on your simulation, declare either 'player' or 'opponent' as the winner.`,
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
