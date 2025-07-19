'use server';
/**
 * @fileOverview An AI flow to suggest personality traits for a CritterCraft pet.
 *
 * - suggestTraits - A function that suggests new personality traits based on pet history.
 * - SuggestTraitsInput - The input type for the suggestTraits function.
 * - SuggestTraitsOutput - The return type for the suggestTraits function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const SuggestTraitsInputSchema = z.object({
  species: z.string().describe('The species of the pet (e.g., "RoboDog").'),
  currentTraits: z
    .array(z.string())
    .describe('The list of current personality traits the pet has.'),
  interactionHistory: z
    .array(z.string())
    .describe(
      'A log of recent interactions the owner has had with the pet.'
    ),
});
export type SuggestTraitsInput = z.infer<typeof SuggestTraitsInputSchema>;

const SuggestTraitsOutputSchema = z.object({
  suggestedTraits: z
    .array(
      z.object({
        trait: z.string().describe('The suggested personality trait.'),
        reasoning: z
          .string()
          .describe(
            'A brief explanation for why this trait is being suggested based on the pet s history.'
          ),
      })
    )
    .describe(
      'A list of 2-3 suggested personality traits for the pet to evolve into.'
    ),
});
export type SuggestTraitsOutput = z.infer<typeof SuggestTraitsOutputSchema>;

export async function suggestTraits(
  input: SuggestTraitsInput
): Promise<SuggestTraitsOutput> {
  return suggestTraitsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestTraitsPrompt',
  input: { schema: SuggestTraitsInputSchema },
  output: { schema: SuggestTraitsOutputSchema },
  prompt: `You are an AI Personality Engine for a game called CritterCraft. Your job is to analyze a pet's history and suggest new personality traits that reflect its experiences.

The pet's species is: {{{species}}}.
Its current personality traits are: {{#each currentTraits}}'{{this}}' {{/each}}.
Its recent interaction history is:
{{#each interactionHistory}}
- {{{this}}}
{{/each}}

Based on this information, suggest 2 or 3 new personality traits. The traits should be a single descriptive word (e.g., "Brave", "Curious", "Picky", "Energetic"). For each suggestion, provide a concise reason based on the pet's interaction history. Do not suggest traits the pet already has.
`,
});

const suggestTraitsFlow = ai.defineFlow(
  {
    name: 'suggestTraitsFlow',
    inputSchema: SuggestTraitsInputSchema,
    outputSchema: SuggestTraitsOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
