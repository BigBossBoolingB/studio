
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

const EffectiveStatsSchema = z.object({
  EHP: z.number().describe('Effective Health Points'),
  EATK: z.number().describe('Effective Attack'),
  EDEF: z.number().describe('Effective Defense'),
  ESPD: z.number().describe('Effective Speed'),
  EENR: z.number().describe('Effective Energy'),
});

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
  personalityTraits: z
    .array(z.string())
    .describe("The critter's personality traits."),
  effectiveStats: EffectiveStatsSchema.optional(), // Make optional here
});

const BattleInputSchema = z.object({
  player: CritterSchema.extend({
    effectiveStats: EffectiveStatsSchema, // Required in the final input
  }),
  opponent: CritterSchema.extend({
    effectiveStats: EffectiveStatsSchema, // Required in the final input
  }),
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

// The public-facing function that calculates stats before calling the flow.
export async function battle(
  input: z.infer<typeof CritterBattleInputSchema>
): Promise<BattleOutput> {
  const calculateEffectiveStats = (critter: z.infer<typeof CritterSchema>) => {
    return {
      EHP: critter.attributes.vitality * 10 + critter.level * 5 + 50,
      EATK: critter.attributes.strength * 2 + critter.level,
      EDEF: critter.attributes.vitality * 1 + critter.level,
      ESPD: critter.attributes.agility * 2 + critter.level,
      EENR: 100, // All pets start with 100 energy
    };
  };

  const battleInput: BattleInput = {
    player: {
      ...input.player,
      effectiveStats: calculateEffectiveStats(input.player),
    },
    opponent: {
      ...input.opponent,
      effectiveStats: calculateEffectiveStats(input.opponent),
    },
    environment: input.environment,
  };

  return battleFlow(battleInput);
}

// Define a separate schema for the external input to `battle` function
// which doesn't have the calculated effectiveStats.
const CritterBattleInputSchema = z.object({
  player: CritterSchema.omit({ effectiveStats: true }),
  opponent: CritterSchema.omit({ effectiveStats: true }),
  environment: z
    .string()
    .describe('The environment where the battle takes place.'),
});

const prompt = ai.definePrompt({
  name: 'battlePrompt',
  input: { schema: BattleInputSchema },
  output: { schema: BattleOutputSchema },
  model: 'googleai/gemini-1.5-flash-latest',
  prompt: `You are a battle commentator for a game called CritterCraft. Your job is to create an exciting, turn-by-turn narrative for a fight between two critters.

The battle is taking place in the following environment: {{{environment}}}. This environment may give an advantage or disadvantage to certain types of critters.

The player's critter is:
- Name: {{{player.name}}}
- Species: {{{player.species}}}
- Level: {{{player.level}}}
- Effective Stats: HP: {{{player.effectiveStats.EHP}}}, ATK: {{{player.effectiveStats.EATK}}}, DEF: {{{player.effectiveStats.EDEF}}}, SPD: {{{player.effectiveStats.ESPD}}}
- Personality: {{#each player.personalityTraits}}'{{this}}' {{/each}}

The opponent's critter is:
- Name: {{{opponent.name}}}
- Species: {{{opponent.species}}}
- Level: {{{opponent.level}}}
- Effective Stats: HP: {{{opponent.effectiveStats.EHP}}}, ATK: {{{opponent.effectiveStats.EATK}}}, DEF: {{{opponent.effectiveStats.EDEF}}}, SPD: {{{opponent.effectiveStats.ESPD}}}
- Personality: {{#each opponent.personalityTraits}}'{{this}}' {{/each}}

1.  **Simulate the Battle**: Based on the provided effective combat stats (EHP, EATK, EDEF, ESPD), personality traits, and the environment, determine who would likely win. The critter with higher effective stats should have an advantage. A basic attack's damage should be influenced by the attacker's strength.
2.  **Personality Influence**: Simple personality traits can influence the battle. An 'Aggressive' pet might deal slightly more damage. A 'Sturdy' pet might take slightly less. A 'Brave' pet might get an attack bonus when its HP is low. A 'Timid' pet might have a higher chance to miss. Incorporate these simple modifiers into your simulation.
3.  **Energy Management**: Each powerful move consumes energy (EENR). A critter that runs out of energy will be tired and less effective. Incorporate this into your simulation. A higher intelligence stat might mean more efficient energy use.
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
