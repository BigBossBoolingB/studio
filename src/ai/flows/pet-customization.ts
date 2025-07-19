// Pet customization flow to suggest names and personality traits for a virtual pet.

'use server';

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PetCustomizationInputSchema = z.object({
  petHistory: z
    .string()
    .describe(
      'The on-chain history of the pet, used to tailor suggestions.'
    ),
});
export type PetCustomizationInput = z.infer<typeof PetCustomizationInputSchema>;

const PetCustomizationOutputSchema = z.object({
  suggestedName: z.string().describe('A suggested name for the pet.'),
  suggestedTraits: z
    .array(z.string())
    .describe('A list of suggested personality traits for the pet.'),
});
export type PetCustomizationOutput = z.infer<typeof PetCustomizationOutputSchema>;

export async function customizePet(
  input: PetCustomizationInput
): Promise<PetCustomizationOutput> {
  return customizePetFlow(input);
}

const prompt = ai.definePrompt({
  name: 'petCustomizationPrompt',
  input: {schema: PetCustomizationInputSchema},
  output: {schema: PetCustomizationOutputSchema},
  prompt: `Based on the pet\'s on-chain history: {{{petHistory}}}, suggest a name and a few personality traits. Return the output in JSON format.`,
});

const customizePetFlow = ai.defineFlow(
  {
    name: 'customizePetFlow',
    inputSchema: PetCustomizationInputSchema,
    outputSchema: PetCustomizationOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
