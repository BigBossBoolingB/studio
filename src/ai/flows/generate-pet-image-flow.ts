
'use server';
/**
 * @fileOverview An AI flow to generate an image of a pet from a description.
 *
 * - generatePetImage - A function that creates an image from a text prompt.
 * - GeneratePetImageInput - The input type for the generatePetImage function.
 * - GeneratePetImageOutput - The return type for the generatePetImage function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const GeneratePetImageInputSchema = z.object({
  description: z
    .string()
    .describe('A detailed description of the pet to be generated.'),
});
export type GeneratePetImageInput = z.infer<typeof GeneratePetImageInputSchema>;

const GeneratePetImageOutputSchema = z.object({
  imageDataUri: z.string().describe('The generated image as a data URI.'),
});
export type GeneratePetImageOutput = z.infer<
  typeof GeneratePetImageOutputSchema
>;

export async function generatePetImage(
  input: GeneratePetImageInput
): Promise<GeneratePetImageOutput> {
  const { media } = await ai.generate({
    model: 'googleai/gemini-2.0-flash-preview-image-generation',
    prompt: `A 3D render of a digital pet for a game, cinematic lighting, high detail, cute, full body, plain background. The pet should be: ${input.description}`,
    config: {
      responseModalities: ['TEXT', 'IMAGE'],
    },
  });

  if (!media?.url) {
    throw new Error('Image generation failed.');
  }

  return {
    imageDataUri: media.url,
  };
}
