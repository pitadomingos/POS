"use client";

import { useState } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Bot, Zap } from 'lucide-react';
import { generateFinancialReportInsights } from '@/ai/flows/generate-financial-report-insights';
import type { Sale, Expense, Income } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';

type FinancialAiInsightsProps = {
  sales: Sale[];
  expenses: Expense[];
  incomes: Income[];
};

export default function FinancialAiInsights({ sales, expenses, incomes }: FinancialAiInsightsProps) {
  const [insights, setInsights] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleGenerateInsights = async () => {
    setIsLoading(true);
    setInsights(null);
    try {
      const salesRevenue = sales.reduce((acc, s) => acc + s.total, 0);
      const otherIncome = incomes.reduce((acc, i) => acc + i.amount, 0);

      const financialData = {
        totalIncome: salesRevenue + otherIncome,
        totalExpenses: expenses.reduce((acc, e) => acc + e.amount, 0),
        recentSales: sales.slice(-50), // Use a subset for brevity
        recentExpenses: expenses.slice(-50),
        otherIncomes: incomes.slice(-50),
      };
      const financialDataString = JSON.stringify(financialData, null, 2);

      const result = await generateFinancialReportInsights({
        financialData: financialDataString,
      });
      setInsights(result.insights);
    } catch (error) {
      console.error('Error generating AI financial insights:', error);
      toast({
        variant: "destructive",
        title: "Error Generating Insights",
        description: "Could not connect to the AI service. Please try again later.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="flex flex-col h-full">
      <CardHeader>
        <div className="flex items-center gap-2">
          <Bot className="w-6 h-6 text-primary" />
          <CardTitle className="font-headline">AI Financial Analyst</CardTitle>
        </div>
        <CardDescription>
          Let AI analyze your financial data for key insights.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex-grow">
        {isLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-[80%]" />
            <Skeleton className="h-4 w-full mt-4" />
            <Skeleton className="h-4 w-[90%]" />
          </div>
        ) : insights ? (
          <div className="prose prose-sm prose-invert text-sm text-muted-foreground whitespace-pre-wrap">
            {insights}
          </div>
        ) : (
          <div className="text-center text-muted-foreground py-8">
            <p>Click the button to generate your financial health summary.</p>
          </div>
        )}
      </CardContent>
      <CardFooter>
        <Button
          onClick={handleGenerateInsights}
          disabled={isLoading}
          className="w-full"
        >
          {isLoading ? (
            'Generating...'
          ) : (
            <>
              <Zap className="mr-2 h-4 w-4" />
              Analyze Financials
            </>
          )}
        </Button>
      </CardFooter>
    </Card>
  );
}
