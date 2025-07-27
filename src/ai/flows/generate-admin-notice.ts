
'use server';
/**
 * @fileOverview An AI flow to generate admin notices and chat responses.
 *
 * - generateAdminNotice - A function that generates a notice for app users.
 * - generateChatResponse - A function that generates a response for the chat.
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


// New Chatbot Flow
const ChatInputSchema = z.object({
  message: z.string().describe('The user message in the chat.'),
});
export type ChatInput = z.infer<typeof ChatInputSchema>;

const ChatOutputSchema = z.object({
  response: z
    .string()
    .describe('The AI assistant\'s response to the user.'),
});
export type ChatOutput = z.infer<typeof ChatOutputSchema>;

export async function generateChatResponse(input: ChatInput): Promise<ChatOutput> {
    return chatFlow(input);
}

const chatPrompt = ai.definePrompt({
    name: 'chatPrompt',
    input: { schema: ChatInputSchema },
    output: { schema: ChatOutputSchema },
    prompt: `You are an AI assistant in a global chat for an investment app. Your name is Admin.
    Your role is to be helpful and answer user questions about investing in a simple and clear way.
    Keep your responses concise and friendly. The conversation is in Bengali.

    User's message: {{{message}}}
    
    Generate a helpful response.`
});

const chatFlow = ai.defineFlow({
    name: 'chatFlow',
    inputSchema: ChatInputSchema,
    outputSchema: ChatOutputSchema,
}, async (input) => {
    const { output } = await chatPrompt(input);
    return output!;
});
