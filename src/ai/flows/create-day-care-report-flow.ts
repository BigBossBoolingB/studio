
'use server';
/**
 * @fileOverview An AI flow to generate a summary report of a pet's stay at a day care.
 *
 * - createDayCareReport - A function that generates the report.
 * - CreateDayCareReportInput - The input type for the createDayCareReport function.
 * - CreateDayCareReportOutput - The return type for the createDayCareReport function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const CreateDayCareReportInputSchema = z.object({
  name: z.string().describe("The pet's name."),
  species: z.string().describe('The species of the pet.'),
  personalityTraits: z
    .array(z.string())
    .describe("The pet's personality traits."),
  dayCareName: z.string().describe('The name of the day care service.'),
});
export type CreateDayCareReportInput = z.infer<
  typeof CreateDayCareReportInputSchema
>;

const CreateDayCareReportOutputSchema = z.object({
  report: z
    .string()
    .describe(
      'A short, one-sentence creative summary of what the pet did at the day care. This should be imaginative and reflect the pet\'s species and personality.'
    ),
});
export type CreateDayCareReportOutput = z.infer<
  typeof CreateDayCareReportOutputSchema
>;

export async function createDayCareReport(
  input: CreateDayCareReportInput
): Promise<CreateDayCareReportOutput> {
  return createDayCareReportFlow(input);
}

const prompt = ai.definePrompt({
  name: 'createDayCareReportPrompt',
  input: { schema: CreateDayCareReportInputSchema },
  output: { schema: CreateDayCareReportOutputSchema },
  model: 'googleai/gemini-1.5-flash-latest',
  prompt: `You are a day care attendant for a game called CritterForge. Your job is to write a short, one-sentence report about a pet's stay.

The pet is {{{name}}}, a {{{species}}}.
Its personality is: {{#each personalityTraits}}'{{this}}' {{/each}}.
It stayed at "{{{dayCareName}}}".

Write a creative, positive, one-sentence summary of its time here.
For example, if it's a 'Curious' RoboDog, it might have 'spent the afternoon chasing holographic butterflies'.
If it's a 'Sturdy' Rock Golem, it might have 'won a friendly wrestling match with a Gritty Golem'.
Be imaginative!`,
});

const createDayCareReportFlow = ai.defineFlow(
  {
    name: 'createDayCareReportFlow',
    inputSchema: CreateDayCareReportInputSchema,
    outputSchema: CreateDayCareReportOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
