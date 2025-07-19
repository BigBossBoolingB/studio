// src/ai/flows/suggest-traits.ts
'use server';
/**
 * @fileOverview A flow for suggesting personality trait evolutions for a pet based on its on-chain history.
 *
 * - suggestTraits - A function that suggests personality traits for a pet.
 * - SuggestTraitsInput - The input type for the suggestTraits function.
 * - SuggestTraitsOutput - The return type for the suggestTraits function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestTraitsInputSchema = z.object({
  petName: z.string().describe('The name of the pet.'),
  onChainHistory: z.string().describe('The on-chain history of the pet as a JSON stringified array of events.'),
  currentTraits: z.array(z.string()).describe('The current personality traits of the pet.'),
});
export type SuggestTraitsInput = z.infer<typeof SuggestTraitsInputSchema>;

const SuggestTraitsOutputSchema = z.object({
  suggestedTraits: z.array(z.string()).describe('Suggested personality traits for the pet based on its history.'),
  explanation: z.string().describe('An explanation of why these traits are suggested.'),
});
export type SuggestTraitsOutput = z.infer<typeof SuggestTraitsOutputSchema>;

export async function suggestTraits(input: SuggestTraitsInput): Promise<SuggestTraitsOutput> {
  return suggestTraitsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestTraitsPrompt',
  input: {schema: SuggestTraitsInputSchema},
  output: {schema: SuggestTraitsOutputSchema},
  prompt: `You are a pet personality evolution advisor. Given the pet's name, on-chain history, and current traits, suggest new personality traits that would be a natural evolution.

Pet Name: {{{petName}}}
On-Chain History: {{{onChainHistory}}}
Current Traits: {{#each currentTraits}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}

Suggest three new traits and explain why they are suggested based on the pet's history.

Output in JSON format:
{
  "suggestedTraits": ["trait1", "trait2", "trait3"],
  "explanation": "Explanation of why these traits are suggested."
}
`,
});

const suggestTraitsFlow = ai.defineFlow(
  {
    name: 'suggestTraitsFlow',
    inputSchema: SuggestTraitsInputSchema,
    outputSchema: SuggestTraitsOutputSchema,
  },
  async input => {
    try {
      // Parse the onChainHistory string into a Javascript array.
      const parsedHistory = JSON.parse(input.onChainHistory);
      const augmentedInput = {...input, onChainHistory: JSON.stringify(parsedHistory)};

      const {output} = await prompt(augmentedInput);
      return output!;
    } catch (error: any) {
      console.error("Error parsing onChainHistory: ", error);
      throw new Error(`Failed to parse on-chain history: ${error.message}`);
    }
  }
);
