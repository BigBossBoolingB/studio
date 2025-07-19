'use server';
/**
 * @fileOverview An AI flow for simulating a battle between two critters.
 *
 * - simulateBattle - A function that generates a narrative log of a battle.
 * - BattleInput - The input type for the simulateBattle function.
 * - BattleOutput - The return type for the simulateBattle function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const CritterStatsSchema = z.object({
  name: z.string().describe("The critter's name."),
  species: z.string().describe('The species of the critter.'),
  level: z.number().describe("The critter's current level."),
  attributes: z.object({
    strength: z.number().describe("The critter's strength."),
    agility: z.number().describe("The critter's agility."),
    intelligence: z.number().describe("The critter's intelligence."),
    vitality: z.number().describe("The critter's vitality."),
  }),
});

const BattleInputSchema = z.object({
  playerCritter: CritterStatsSchema,
  opponentCritter: CritterStatsSchema,
});
export type BattleInput = z.infer<typeof BattleInputSchema>;

const BattleOutputSchema = z.object({
  battleLog: z
    .array(z.string())
    .describe(
      'A turn-by-turn narrative of the battle, describing the actions of each critter.'
    ),
  winner: z
    .string()
    .describe(
      "The name of the winning critter. Should match one of the input critter names."
    ),
});
export type BattleOutput = z.infer<typeof BattleOutputSchema>;

export async function simulateBattle(
  input: BattleInput
): Promise<BattleOutput> {
  return battleFlow(input);
}

const prompt = ai.definePrompt({
  name: 'battlePrompt',
  input: { schema: BattleInputSchema },
  output: { schema: BattleOutputSchema },
  prompt: `You are a battle commentator for a game called CritterCraft. Your job is to narrate a fight between two critters based on their stats. The narration should be exciting and descriptive.

The battle should have multiple turns. In each turn, one critter attacks and the other defends. The outcome of each action should be influenced by the critters' stats.
- Strength determines physical attack power.
- Agility determines the chance to dodge an attack.
- Intelligence can be used for clever tactics or special attacks.
- Vitality determines how much damage a critter can take.

Higher stats give a critter an advantage. A higher level also gives a significant advantage.

Here are the combatants:
Player: {{{playerCritter.name}}}, a Level {{{playerCritter.level}}} {{{playerCritter.species}}}
Stats: Str: {{{playerCritter.attributes.strength}}}, Agi: {{{playerCritter.attributes.agility}}}, Int: {{{playerCritter.attributes.intelligence}}}, Vit: {{{playerCritter.attributes.vitality}}}

Opponent: {{{opponentCritter.name}}}, a Level {{{opponentCritter.level}}} {{{opponentCritter.species}}}
Stats: Str: {{{opponentCritter.attributes.strength}}}, Agi: {{{opponentCritter.attributes.agility}}}, Int: {{{opponentCritter.attributes.intelligence}}}, Vit: {{{opponentCritter.attributes.vitality}}}

Generate a battle log with 3-5 entries describing the fight turn by turn.
Finally, declare the winner. The winner should be the critter with the clear overall advantage in stats and level.`,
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
