// src/ai/flows/generate-admin-notice.ts
'use server';

/**
 * @fileOverview AI-powered admin notice generator for the TikTok Bangla Booster platform.
 *
 * - generateAdminNotice - A function that generates admin notices.
 * - GenerateAdminNoticeInput - The input type for the generateAdminNotice function.
 * - GenerateAdminNoticeOutput - The return type for the generateAdminNotice function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateAdminNoticeInputSchema = z.object({
  topic: z.string().describe('The topic of the admin notice.'),
  tone: z.string().describe('The desired tone of the admin notice (e.g., informative, urgent, friendly).'),
  length: z.string().describe('The desired length of the admin notice (e.g., short, medium, long).'),
});
export type GenerateAdminNoticeInput = z.infer<typeof GenerateAdminNoticeInputSchema>;

const GenerateAdminNoticeOutputSchema = z.object({
  notice: z.string().describe('The generated admin notice.'),
});
export type GenerateAdminNoticeOutput = z.infer<typeof GenerateAdminNoticeOutputSchema>;

export async function generateAdminNotice(input: GenerateAdminNoticeInput): Promise<GenerateAdminNoticeOutput> {
  return generateAdminNoticeFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateAdminNoticePrompt',
  input: {schema: GenerateAdminNoticeInputSchema},
  output: {schema: GenerateAdminNoticeOutputSchema},
  prompt: `You are an expert copywriter for TikTok Bangla Booster. Your task is to generate engaging and informative admin notices for the platform users.

  Topic: {{{topic}}}
  Tone: {{{tone}}}
  Length: {{{length}}}

  Please generate a compelling admin notice based on the provided topic, tone, and length. The notice should be clear, concise, and attention-grabbing, suitable for display on the platform's homepage.  It must be written in one paragraph.
  `,
});

const generateAdminNoticeFlow = ai.defineFlow(
  {
    name: 'generateAdminNoticeFlow',
    inputSchema: GenerateAdminNoticeInputSchema,
    outputSchema: GenerateAdminNoticeOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
