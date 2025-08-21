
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
    vitality: z.number().describe("The critter's vitality."),
    charisma: z.number().describe("The critter's charisma."),
  }),
});
export type TrainInGymInput = z.infer<typeof TrainInGymInputSchema>;

const TrainInGymOutputSchema = z.object({
  trainingLog: z
    .string()
    .describe(
      'A short, exciting narrative of the training session, describing the activity and the outcome. Should be 1-2 sentences.'
    ),
  xpEarned: z.number().describe('The amount of XP earned from the training session.'),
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
  model: 'googleai/gemini-1.5-flash-latest',
  prompt: `You are a training coach for a game called CritterForge. Your job is to describe a training session for a critter that results in them earning experience points (XP).

The critter's name is {{{name}}}, a Level {{{level}}} {{{species}}}.
Stats: Str: {{{attributes.strength}}}, Agi: {{{attributes.agility}}}, Int: {{{attributes.intelligence}}}, Vit: {{{attributes.vitality}}}, Cha: {{{attributes.charisma}}}

1.  **Choose a Random Attribute to Focus On**: Select ONE of the five attributes (strength, agility, intelligence, vitality, charisma) as the theme for the training.
2.  **Design a Creative Training Scenario**: Create a short, 1-2 sentence description of a training exercise based on the chosen attribute. The scenario should be tailored to the pet's species and level. For example, a high-level RoboDog might run a complex holographic maze (intelligence), while a low-level Flame Squirrel might practice agility by dodging water balloons.
3.  **Determine XP Reward**: Based on the pet's level and the intensity of the imagined exercise, determine an appropriate XP reward. A good range is between 20 and 40 XP.
4.  **Declare the Outcome**: State that the training was successful and mention the XP earned.

Example Output:
- trainingLog: "Sparky lifted a series of increasingly heavy magnetic weights, pushing its limits and gaining valuable experience."
- xpEarned: 25

Generate the training log and the XP earned.`,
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
