'use server';
/**
 * @fileOverview An AI flow for simulating a training session in a gym.
 *
 * - trainInGym - A function that generates a narrative log of a training session and improves a stat.
 * - TrainInGymInput - The input type for the trainInGym function.
 * - TrainInGymOutput - The return type for the trainInGym function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const TrainInGymInputSchema = z.object({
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
export type TrainInGymInput = z.infer<typeof TrainInGymInputSchema>;

const TrainInGymOutputSchema = z.object({
  trainingLog: z
    .string()
    .describe(
      'A short, exciting narrative of the training session, describing the activity and the outcome.'
    ),
  attributeImproved: z.enum(['strength', 'agility', 'intelligence', 'charisma']),
  improvementAmount: z.number().describe('The amount the attribute improved by. Should be 1.'),
});
export type TrainInGymOutput = z.infer<typeof TrainInGymOutputSchema>;

export async function trainInGym(
  input: TrainInGymInput
): Promise<TrainInGymOutput> {
  return trainInGymFlow(input);
}

const prompt = ai.definePrompt({
  name: 'trainInGymPrompt',
  input: { schema: TrainInGymInputSchema },
  output: { schema: TrainInGymOutputSchema },
  prompt: `You are a training coach for a game called CritterCraft. Your job is to describe a training session for a critter based on its stats and level. The training should focus on improving one of its core attributes.

The critter's name is {{{name}}}, a Level {{{level}}} {{{species}}}.
Stats: Str: {{{attributes.strength}}}, Agi: {{{attributes.agility}}}, Int: {{{attributes.intelligence}}}, Cha: {{{attributes.charisma}}}

1.  **Choose an Attribute to Train**: Select ONE of the four attributes (strength, agility, intelligence, charisma) to improve.
2.  **Design a Creative Training Scenario**: Create a short, one-sentence description of a training exercise that would improve the chosen attribute. The scenario should be tailored to the pet's species and level. For example, a high-level RoboDog might run a complex holographic maze to improve intelligence, while a low-level Flame Squirrel might practice agility by dodging water balloons. A pet could practice giving charming speeches to improve charisma.
3.  **Declare the Outcome**: State that the training was successful and that the chosen attribute improved by 1 point.

Example Output:
- trainingLog: "Sparky lifted a series of increasingly heavy magnetic weights, successfully improving its raw power!"
- attributeImproved: "strength"
- improvementAmount: 1

Generate the training log and the specific attribute that was improved. The improvement amount must be 1.`,
});

const trainInGymFlow = ai.defineFlow(
  {
    name: 'trainInGymFlow',
    inputSchema: TrainInGymInputSchema,
    outputSchema: TrainInGymOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
