'use server';

/**
 * @fileOverview Generates insights from sales data using a generative AI model.
 *
 * - generateSalesReportInsights - A function that takes sales data as input and returns AI-generated insights.
 * - GenerateSalesReportInsightsInput - The input type for the generateSalesReportInsights function.
 * - GenerateSalesReportInsightsOutput - The return type for the generateSalesReportInsights function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateSalesReportInsightsInputSchema = z.object({
  salesData: z
    .string()
    .describe(
      'Sales data in JSON format.  Include daily sales, weekly sales, monthly sales, and custom sales reports data.'
    ),
});
export type GenerateSalesReportInsightsInput = z.infer<
  typeof GenerateSalesReportInsightsInputSchema
>;

const GenerateSalesReportInsightsOutputSchema = z.object({
  insights: z
    .string()
    .describe(
      'AI-generated insights from the sales data, highlighting key trends and potential issues.'
    ),
});
export type GenerateSalesReportInsightsOutput = z.infer<
  typeof GenerateSalesReportInsightsOutputSchema
>;

export async function generateSalesReportInsights(
  input: GenerateSalesReportInsightsInput
): Promise<GenerateSalesReportInsightsOutput> {
  return generateSalesReportInsightsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateSalesReportInsightsPrompt',
  input: {schema: GenerateSalesReportInsightsInputSchema},
  output: {schema: GenerateSalesReportInsightsOutputSchema},
  prompt: `You are an expert business analyst specializing in sales data analysis.  You will use the provided sales data to generate insightful observations for the store manager.

Sales Data: {{{salesData}}}

Provide a summary of trends and potential issues in the sales data.  Prioritize the most important insights for the store manager.`,
});

const generateSalesReportInsightsFlow = ai.defineFlow(
  {
    name: 'generateSalesReportInsightsFlow',
    inputSchema: GenerateSalesReportInsightsInputSchema,
    outputSchema: GenerateSalesReportInsightsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
