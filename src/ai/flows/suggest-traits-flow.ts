
'use server';
/**
 * @fileOverview An AI flow to suggest personality traits for a CritterForge pet based on its detailed history.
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
      'A log of general interactions the owner has had with the pet (e.g., feeding, playing, chatting).'
    ),
  battleHistory: z
    .array(z.string())
    .describe(
      'A log of the pet\'s battle experiences (e.g., wins, losses, specific opponents).'
    ),
  questHistory: z
    .array(z.string())
    .describe('A log of the quests the pet has completed.'),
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
  model: 'googleai/gemini-1.5-flash-latest',
  prompt: `You are an AI Psychologist for a game called CritterForge. Your job is to analyze a pet's complete history—its psyche—and suggest new personality traits that reflect its emergent consciousness.

The pet's species is: {{{species}}}.
Its current personality traits are: {{#each currentTraits}}'{{this}}' {{/each}}.

Analyze the following historical data to identify deep-seated patterns and suggest 2-3 new, meaningful personality traits. Provide a concise, psychologically-grounded reason for each suggestion. Do not suggest traits the pet already has.

**Battle History (How it handles conflict):**
{{#if battleHistory}}
{{#each battleHistory}}
- {{{this}}}
{{/each}}
{{else}}
No battles recorded.
{{/if}}

**Quest and Job History (Its purpose and problem-solving):**
{{#if questHistory}}
{{#each questHistory}}
- {{{this}}}
{{/each}}
{{else}}
No quests or jobs completed.
{{/if}}

**General Interaction History (Its relationship with its owner):**
{{#if interactionHistory}}
{{#each interactionHistory}}
- {{{this}}}
{{/each}}
{{else}}
No general interactions recorded.
{{/if}}

Example Analysis:
- If Battle History shows many wins against tough opponents, suggest 'Brave' or 'Competitive'.
- If Quest History includes many exploration quests, suggest 'Adventurous'.
- If Interaction History shows the owner only feeds it premium food, suggest 'Picky' or 'Refined'.
- If the pet often works jobs requiring intelligence, suggest 'Diligent' or 'Clever'.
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
