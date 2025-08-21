
'use server';
/**
 * @fileOverview An AI flow to generate a logo image from a description.
 *
 * - generateLogo - A function that creates a logo image from a text prompt.
 * - GenerateLogoInput - The input type for the generateLogo function.
 * - GenerateLogoOutput - The return type for the generateLogo function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const GenerateLogoInputSchema = z.object({
  description: z
    .string()
    .describe('A detailed description of the logo to be generated.'),
});
export type GenerateLogoInput = z.infer<typeof GenerateLogoInputSchema>;

const GenerateLogoOutputSchema = z.object({
  imageDataUri: z.string().describe('The generated logo as a data URI.'),
});
export type GenerateLogoOutput = z.infer<typeof GenerateLogoOutputSchema>;

// This flow is now deprecated in favor of the unified generatePetImage flow,
// but is kept for potential standalone use.
export async function generateLogo(
  input: GenerateLogoInput
): Promise<GenerateLogoOutput> {
  const { media } = await ai.generate({
    model: 'googleai/gemini-2.0-flash-preview-image-generation',
    prompt: `A simple, modern, flat, vector-style logo for a brand, sticker style, plain white background, no text. The logo should represent: ${input.description}`,
    config: {
      responseModalities: ['TEXT', 'IMAGE'],
    },
  });

  if (!media?.url) {
    throw new Error('Logo generation failed.');
  }

  return {
    imageDataUri: media.url,
  };
}
