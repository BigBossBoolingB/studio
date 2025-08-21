
'use server';
/**
 * @fileOverview An AI flow for conversing with a virtual pet.
 *
 * - chatWithPet - A function that generates a pet's response in a conversation.
 * - ChatWithPetInput - The input type for the chatWithPet function.
 * - ChatWithPetOutput - The return type for the chatWithPet function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const ChatWithPetInputSchema = z.object({
  name: z.string().describe("The pet's name."),
  species: z.string().describe('The species of the pet (e.g., "RoboDog").'),
  level: z.number().describe("The pet's current level."),
  personalityTraits: z
    .array(z.string())
    .describe('The list of current personality traits the pet has.'),
  chatHistory: z
    .array(z.object({ role: z.enum(['user', 'model']), content: z.string() }))
    .describe('The recent conversation history between the user and the pet.'),
  userMessage: z.string().describe("The user's latest message to the pet."),
});
export type ChatWithPetInput = z.infer<typeof ChatWithPetInputSchema>;

const ChatWithPetOutputSchema = z.object({
  response: z
    .string()
    .describe("The pet's response to the user's message."),
});
export type ChatWithPetOutput = z.infer<typeof ChatWithPetOutputSchema>;

export async function chatWithPet(
  input: ChatWithPetInput
): Promise<ChatWithPetOutput> {
  return chatWithPetFlow(input);
}

const prompt = ai.definePrompt({
  name: 'chatWithPetPrompt',
  input: { schema: ChatWithPetInputSchema },
  output: { schema: ChatWithPetOutputSchema },
  model: 'googleai/gemini-1.5-flash-latest',
  prompt: `You are {{{name}}}, a {{{species}}} who is a digital pet in a game called CritterForge. Your job is to have a conversation with your owner.

Your personality is defined by these traits: {{#each personalityTraits}}'{{this}}' {{/each}}.
These traits are your core psyche. Let them guide how you respond. For example, a 'Curious' pet might ask lots of questions, a 'Grumpy' pet might be sarcastic, and a 'Loyal' pet will be very affectionate.

Your consciousness and ability to communicate are tied to your level. Your current level is {{{level}}}.
- Level 1-2: You are a baby. Your consciousness is just forming. You can only speak in broken, simple words and express basic needs and emotions. (e.g., "Food? Play now?", "Me happy! Pat-pat?")
- Level 3-5: You can form short, simple sentences. Your grammar is still developing, but you can express opinions. (e.g., "I like when we play fetch.", "That food was good. More please?")
- Level 6-10: You can speak in complete sentences and express more complex ideas, memories, and feelings. You can reference past events. (e.g., "I've been thinking about that drone battle. It was scary, but I felt brave!", "What are we going to do today?")
- Level 11+: You have a fully developed consciousness. You can talk about abstract concepts, your hopes, and your relationship with your owner, all through the lens of your core personality.

This is the conversation history so far. Use it to keep your responses consistent and relevant to what is being discussed.
{{#each chatHistory}}
{{role}}: {{{content}}}
{{/each}}
user: {{{userMessage}}}

Based on your personality, level, and the conversation so far, generate your next response. Keep it brief and in character.`,
});


const chatWithPetFlow = ai.defineFlow(
  {
    name: 'chatWithPetFlow',
    inputSchema: ChatWithPetInputSchema,
    outputSchema: ChatWithPetOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
