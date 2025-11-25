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
import { generateSalesReportInsights } from '@/ai/flows/generate-sales-report-insights';
import type { Sale } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';

type AiInsightsProps = {
  sales: Sale[];
};

export default function AiInsights({ sales }: AiInsightsProps) {
  const [insights, setInsights] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleGenerateInsights = async () => {
    setIsLoading(true);
    setInsights(null);
    try {
      const salesDataString = JSON.stringify(sales.slice(0, 100)); // Use a subset of data
      const result = await generateSalesReportInsights({
        salesData: salesDataString,
      });
      setInsights(result.insights);
    } catch (error) {
      console.error('Error generating AI insights:', error);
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
          <CardTitle className="font-headline">AI-Powered Insights</CardTitle>
        </div>
        <CardDescription>
          Let AI analyze your sales data for key trends and anomalies.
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
            <p>Click the button to generate your sales report summary.</p>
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
              Generate Insights
            </>
          )}
        </Button>
      </CardFooter>
    </Card>
  );
}
