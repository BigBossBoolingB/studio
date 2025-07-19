import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/googleai';

export const ai = genkit({
  plugins: [googleAI()],
  // By default, Genkit uses gemini-2.0-flash.
  // You can specify a different model here.
  // model: 'googleai/gemini-1.5-flash-latest',
});
