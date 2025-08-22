
'use server';
/**
 * @fileOverview An AI flow to generate an image of a pet from a description,
 * with an optional logo composited onto it.
 *
 * - generatePetImage - A function that creates an image from a text prompt and composites a logo.
 * - GeneratePetImageInput - The input type for the generatePetImage function.
 * - GeneratePetImageOutput - The return type for the generatePetImage function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const GeneratePetImageInputSchema = z.object({
  description: z
    .string()
    .describe('A detailed description of the pet to be generated.'),
  logoDescription: z
    .string()
    .optional()
    .describe('An optional description for a logo to be placed on the pet.'),
  logoPosition: z
    .enum(['none', 'top-left', 'top-right'])
    .default('none')
    .describe('The position to place the logo on the image.'),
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
  // Construct the prompt. Start with the base pet description.
  let prompt = `A 3D render of a digital pet for a game, cinematic lighting, high detail, cute, full body, plain background. The pet should be: ${input.description}.`;

  // If a logo is requested, add instructions to the prompt.
  if (
    input.logoDescription &&
    input.logoPosition &&
    input.logoPosition !== 'none'
  ) {
    const logoPrompt = `It has a simple, modern, flat, vector-style logo on its body. The logo should be small and positioned on the ${input.logoPosition.replace('-', ' ')}. The logo represents: ${input.logoDescription}. Do not include any text in the logo.`;
    prompt += ` ${logoPrompt}`;
  }

  const { media: petMedia } = await ai.generate({
    model: 'googleai/gemini-2.0-flash-preview-image-generation',
    prompt: prompt,
    config: {
      responseModalities: ['TEXT', 'IMAGE'],
    },
  });

  if (!petMedia?.url) {
    throw new Error('Image generation failed.');
  }

  return {
    imageDataUri: petMedia.url,
  };
}
