
'use server';
/**
 * @fileOverview An AI flow to generate admin notices.
 *
 * - generateAdminNotice - A function that generates a notice for app users.
 * - AdminNoticeInput - The input type for the generateAdminNotice function.
 * - AdminNoticeOutput - The return type for the generateAdminNotice function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AdminNoticeInputSchema = z.object({
  topic: z.string().describe('The topic for the admin notice.'),
});
export type AdminNoticeInput = z.infer<typeof AdminNoticeInputSchema>;

const AdminNoticeOutputSchema = z.object({
  notice: z
    .string()
    .describe('The generated notice for the users of the app.'),
});
export type AdminNoticeOutput = z.infer<typeof AdminNoticeOutputSchema>;

export async function generateAdminNotice(
  input: AdminNoticeInput
): Promise<AdminNoticeOutput> {
  return generateAdminNoticeFlow(input);
}

const generateAdminNoticePrompt = ai.definePrompt({
  name: 'generateAdminNoticePrompt',
  input: {schema: AdminNoticeInputSchema},
  output: {schema: AdminNoticeOutputSchema},
  prompt: `You are an expert copywriter for a fintech app in Bangladesh.

Generate a short, friendly, and engaging notice for the app users about the following topic: {{{topic}}}

The notice should be in Bengali.
It should be encouraging and clear.`,
});

const generateAdminNoticeFlow = ai.defineFlow(
  {
    name: 'generateAdminNoticeFlow',
    inputSchema: AdminNoticeInputSchema,
    outputSchema: AdminNoticeOutputSchema,
  },
  async input => {
    const {output} = await generateAdminNoticePrompt(input);
    return output!;
  }
);
