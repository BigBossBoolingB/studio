
'use server';
/**
 * @fileOverview An AI flow for simulating a pet performing a job.
 *
 * - performJob - A function that generates a narrative of a job session and calculates earnings.
 * - PerformJobInput - The input type for the performJob function.
 * - PerformJobOutput - The return type for the performJob function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const JobSchema = z.object({
  id: z.string(),
  title: z.string().describe('The title of the job.'),
  description: z.string().describe('A brief description of the job.'),
  requiredAttribute: z
    .enum(['strength', 'agility', 'intelligence', 'vitality', 'charisma'])
    .describe('The primary attribute required for this job.'),
  baseReward: z.number().describe('The base PTCN reward for the job.'),
});

const PerformJobInputSchema = z.object({
  name: z.string().describe("The critter's name."),
  species: z.string().describe('The species of the critter.'),
  attributes: z.object({
    strength: z.number(),
    agility: z.number(),
    intelligence: z.number(),
    vitality: z.number(),
    charisma: z.number(),
  }),
  personalityTraits: z.array(z.string()),
  job: JobSchema,
});
export type PerformJobInput = z.infer<typeof PerformJobInputSchema>;

const PerformJobOutputSchema = z.object({
  jobLog: z
    .string()
    .describe(
      'A short, narrative log of the pet performing the job. This should be creative and reflect the pet\'s personality and how well its stats match the job requirement. 1-2 sentences.'
    ),
  bitsEarned: z
    .number()
    .describe('The total amount of PTCN earned from the job.'),
  xpEarned: z.number().describe('The amount of XP earned from the job.'),
});
export type PerformJobOutput = z.infer<typeof PerformJobOutputSchema>;

export async function performJob(
  input: PerformJobInput
): Promise<PerformJobOutput> {
  return performJobFlow(input);
}

const prompt = ai.definePrompt({
  name: 'performJobPrompt',
  input: { schema: PerformJobInputSchema },
  output: { schema: PerformJobOutputSchema },
  model: 'googleai/gemini-1.5-flash-latest',
  prompt: `You are a job supervisor for a game called CritterForge. Your job is to describe a pet's performance at a job and calculate its earnings.

The pet is {{{name}}}, a {{{species}}}.
Personality: {{#each personalityTraits}}'{{this}}' {{/each}}.
Attributes: Str: {{{attributes.strength}}}, Agi: {{{attributes.agility}}}, Int: {{{attributes.intelligence}}}, Vit: {{{attributes.vitality}}}, Cha: {{{attributes.charisma}}}

The job is "{{{job.title}}}".
Description: {{{job.description}}}
It primarily requires the '{{{job.requiredAttribute}}}' attribute.

1.  **Calculate Earnings**:
    *   The base reward is {{{job.baseReward}}} PTCN.
    *   The pet's relevant skill is its value in the '{{{job.requiredAttribute}}}' attribute.
    *   Add a bonus to PTCN earned based on the skill level. A skill of 10 should give a 25% bonus, a skill of 20 should give a 75% bonus. Calculate a bonus percentage between this range.
    *   The pet also earns XP, equal to half of the base PTCN reward.

2.  **Write Job Log**:
    *   Write a short, 1-2 sentence narrative of the pet at work.
    *   The narrative should be creative and incorporate the pet's species and personality. For example, a 'Curious' pet might get distracted but find something valuable, while a 'Loyal' pet works diligently.
    *   The success described in the narrative should reflect how high the pet's required attribute is. A high-stat pet should be described as performing exceptionally well.

Generate the job log, the total PTCN earned (base + bonus), and the XP earned.`,
});

const performJobFlow = ai.defineFlow(
  {
    name: 'performJobFlow',
    inputSchema: PerformJobInputSchema,
    outputSchema: PerformJobOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
