'use server';
/**
 * @fileOverview An AI flow to generate personalized push notification messages from a pet.
 *
 * - createNotification - A function that generates a notification message.
 * - CreateNotificationInput - The input type for the createNotification function.
 * - CreateNotificationOutput - The return type for the createNotification function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const CreateNotificationInputSchema = z.object({
  species: z.string().describe('The species of the pet (e.g., "RoboDog").'),
  name: z.string().describe("The pet's name."),
  status: z.object({
    mood: z.number().describe('The current mood of the pet (0-100).'),
    hunger: z.number().describe('The current hunger of the pet (0-100).'),
    energy: z.number().describe('The current energy of the pet (0-100).'),
  }),
  personalityTraits: z
    .array(z.string())
    .describe('The list of current personality traits the pet has.'),
});
export type CreateNotificationInput = z.infer<
  typeof CreateNotificationInputSchema
>;

const CreateNotificationOutputSchema = z.object({
  title: z
    .string()
    .describe('A short, catchy title for the notification. E.g., "A message from Sparky"'),
  message: z
    .string()
    .describe(
      'A short, personalized message from the pet to its owner, based on its status and personality. Should be 1 sentence.'
    ),
});
export type CreateNotificationOutput = z.infer<
  typeof CreateNotificationOutputSchema
>;

export async function createNotification(
  input: CreateNotificationInput
): Promise<CreateNotificationOutput> {
  return createNotificationFlow(input);
}

const prompt = ai.definePrompt({
  name: 'createNotificationPrompt',
  input: { schema: CreateNotificationInputSchema },
  output: { schema: CreateNotificationOutputSchema },
  prompt: `You are an AI companion for a virtual pet game called CritterCraft. Your job is to write a short, personalized push notification from the pet to its owner.

The pet's name is {{{name}}}, a {{{species}}}.
Its personality is: {{#each personalityTraits}}'{{this}}' {{/each}}.

Its current status is:
- Mood: {{{status.mood}}}/100
- Hunger: {{{status.hunger}}}/100
- Energy: {{{status.energy}}}/100

Analyze the pet's most pressing need (the lowest stat) and its personality.
Write a short, one-sentence message from the pet's perspective.
For example, if the pet is hungry and curious, it might say 'My circuits are rumbling... is there a new type of battery pack we could try?'. If it has low energy and is loyal, it might say 'Just resting my eyes, but I'm ready to play whenever you are!'.

Generate a title and a message.`,
});

const createNotificationFlow = ai.defineFlow(
  {
    name: 'createNotificationFlow',
    inputSchema: CreateNotificationInputSchema,
    outputSchema: CreateNotificationOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
