
'use server';
/**
 * @fileOverview An AI flow to create a "Memory Card" for a Spaced Repetition System.
 *
 * - createMemoryCard - A function that generates a question/answer pair from an event.
 * - CreateMemoryCardInput - The input type for the createMemoryCard function.
 * - CreateMemoryCardOutput - The return type for the createMemoryCard function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const CreateMemoryCardInputSchema = z.object({
  eventDescription: z
    .string()
    .describe(
      'A detailed description of a significant event in the pet\'s life.'
    ),
});
export type CreateMemoryCardInput = z.infer<typeof CreateMemoryCardInputSchema>;

const CreateMemoryCardOutputSchema = z.object({
  prompt: z
    .string()
    .describe(
      'A question about the event, to be used as a prompt in a review session. E.g., "What trait did Sparky learn after winning the drone battle?"'
    ),
  answer: z
    .string()
    .describe(
      'The specific answer to the prompt. E.g., "He learned the \'Brave\' trait."'
    ),
});
export type CreateMemoryCardOutput = z.infer<
  typeof CreateMemoryCardOutputSchema
>;

export async function createMemoryCard(
  input: CreateMemoryCardInput
): Promise<CreateMemoryCardOutput> {
  return createMemoryCardFlow(input);
}

const prompt = ai.definePrompt({
  name: 'createMemoryCardPrompt',
  input: { schema: CreateMemoryCardInputSchema },
  output: { schema: CreateMemoryCardOutputSchema },
  model: 'googleai/gemini-1.5-flash-latest',
  prompt: `You are an AI Memory Weaver for a virtual pet game. Your job is to take a description of a significant event in a pet's life and turn it into a "Memory Card" for a Spaced Repetition System. This helps the owner bond with their pet by remembering key moments of its psychological development.

The card must have a clear "prompt" (a question) and a concise "answer".

Focus on the emotional or psychological impact of the event. What did the pet learn? How did it feel? Why was this event important for its personality?

Event Description:
{{{eventDescription}}}

Generate a prompt and answer that captures the essence of this memory.`,
});

const createMemoryCardFlow = ai.defineFlow(
  {
    name: 'createMemoryCardFlow',
    inputSchema: CreateMemoryCardInputSchema,
    outputSchema: CreateMemoryCardOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
