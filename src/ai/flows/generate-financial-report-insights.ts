'use server';

/**
 * @fileOverview Generates insights from financial data using a generative AI model.
 *
 * - generateFinancialReportInsights - A function that takes financial data and returns AI-generated insights.
 * - GenerateFinancialReportInsightsInput - The input type for the function.
 * - GenerateFinancialReportInsightsOutput - The return type for the function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateFinancialReportInsightsInputSchema = z.object({
  financialData: z
    .string()
    .describe(
      'Financial data in JSON format. Includes total revenue, total expenses, sales data, and expense data over a period.'
    ),
});
export type GenerateFinancialReportInsightsInput = z.infer<
  typeof GenerateFinancialReportInsightsInputSchema
>;

const GenerateFinancialReportInsightsOutputSchema = z.object({
  insights: z
    .string()
    .describe(
      'AI-generated insights from the financial data, highlighting key trends, profitability, and potential issues.'
    ),
});
export type GenerateFinancialReportInsightsOutput = z.infer<
  typeof GenerateFinancialReportInsightsOutputSchema
>;

export async function generateFinancialReportInsights(
  input: GenerateFinancialReportInsightsInput
): Promise<GenerateFinancialReportInsightsOutput> {
  return generateFinancialReportInsightsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateFinancialReportInsightsPrompt',
  input: {schema: GenerateFinancialReportInsightsInputSchema},
  output: {schema: GenerateFinancialReportInsightsOutputSchema},
  prompt: `You are an expert financial analyst. You will use the provided financial data to generate insightful observations for a store manager.

Financial Data: {{{financialData}}}

Provide a summary of the store's financial health. Focus on profitability, revenue trends, and expense management. Identify key positive highlights and potential red flags.`,
});

const generateFinancialReportInsightsFlow = ai.defineFlow(
  {
    name: 'generateFinancialReportInsightsFlow',
    inputSchema: GenerateFinancialReportInsightsInputSchema,
    outputSchema: GenerateFinancialReportInsightsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
