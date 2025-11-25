"use client";

import { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Tooltip,
  XAxis,
  YAxis,
  Legend,
  Line,
  LineChart,
  ComposedChart,
} from 'recharts';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  format,
  startOfToday,
  eachDayOfInterval,
  eachWeekOfInterval,
  eachMonthOfInterval,
  subDays,
  isWithinInterval,
} from 'date-fns';
import type { Sale, Expense, Income } from '@/lib/types';
import { ChartContainer, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart';
import { DateRangePicker } from '@/components/ui/date-range-picker';
import type { DateRange } from 'react-day-picker';
import { useSettings } from '@/contexts/settings-context';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

type FinancialChartsProps = {
  sales: Sale[];
  expenses: Expense[];
  incomes: Income[];
};

type ChartData = {
  name: string;
  income: number;
  expenses: number;
}[];

const chartConfig = {
  income: {
    label: "Income",
    color: "hsl(var(--chart-2))",
  },
  expenses: {
    label: "Expenses",
    color: "hsl(var(--chart-5))",
  },
} satisfies ChartConfig;

function processFinancialData(sales: Sale[], expenses: Expense[], incomes: Income[], period: 'day' | 'week' | 'month', range: Interval): ChartData {
  let intervalFunction, formatString;
  switch (period) {
    case 'week':
      intervalFunction = eachWeekOfInterval;
      formatString = 'MMM d';
      break;
    case 'month':
      intervalFunction = eachMonthOfInterval;
      formatString = 'MMM yyyy';
      break;
    case 'day':
    default:
      intervalFunction = eachDayOfInterval;
      formatString = 'MMM d';
      break;
  }

  const intervals = intervalFunction(range);
  
  return intervals.map(intervalStart => {
    let intervalEnd;
    switch (period) {
      case 'week':
        intervalEnd = new Date(intervalStart.getTime() + 6 * 24 * 60 * 60 * 1000);
        break;
      case 'month':
        intervalEnd = new Date(intervalStart.getFullYear(), intervalStart.getMonth() + 1, 0, 23, 59, 59);
        break;
      case 'day':
      default:
        intervalEnd = new Date(intervalStart.getFullYear(), intervalStart.getMonth(), intervalStart.getDate(), 23, 59, 59);
        break;
    }
    
    const salesInInterval = sales.filter(sale => isWithinInterval(new Date(sale.date), { start: intervalStart, end: intervalEnd }));
    const revenue = salesInInterval.reduce((acc, sale) => acc + sale.total, 0);

    const otherIncomesInInterval = incomes.filter(income => isWithinInterval(new Date(income.date), { start: intervalStart, end: intervalEnd }));
    const otherIncome = otherIncomesInInterval.reduce((acc, income) => acc + income.amount, 0);
    
    const expensesInInterval = expenses.filter(expense => isWithinInterval(new Date(expense.date), { start: intervalStart, end: intervalEnd }));
    const expenseTotal = expensesInInterval.reduce((acc, expense) => acc + expense.amount, 0);

    return {
      name: format(intervalStart, formatString),
      income: revenue + otherIncome,
      expenses: expenseTotal,
    };
  });
}

export default function FinancialCharts({ sales, expenses, incomes }: FinancialChartsProps) {
  const { settings } = useSettings();
  const today = startOfToday();
  const [customRange, setCustomRange] = useState<DateRange | undefined>({ from: subDays(today, 29), to: today });

  const monthlyData = processFinancialData(sales, expenses, incomes, 'month', { start: subDays(today, 365), end: today });
  const customData = customRange?.from && customRange.to ? processFinancialData(sales, expenses, incomes, 'day', { start: customRange.from, end: customRange.to }) : [];

  const renderChart = (data: ChartData) => (
    <ChartContainer config={chartConfig} className="min-h-[200px] w-full h-[350px]">
      <ComposedChart data={data} accessibilityLayer>
        <CartesianGrid strokeDasharray="3 3" vertical={false} />
        <XAxis
          dataKey="name"
          stroke="hsl(var(--muted-foreground))"
          fontSize={12}
          tickLine={false}
          axisLine={false}
        />
        <YAxis
          stroke="hsl(var(--muted-foreground))"
          fontSize={12}
          tickLine={false}
          axisLine={false}
          tickFormatter={(value) => `${settings.currency}${value}`}
        />
        <Tooltip
          cursor={{ fill: 'hsl(var(--accent) / 0.1)' }}
          content={<ChartTooltipContent formatter={(value, name, props) => (
            <div className="flex flex-col">
              <span className="text-muted-foreground">{props.payload?.name}</span>
               <span style={{color: name === 'income' ? 'hsl(var(--chart-2))' : 'hsl(var(--chart-5))'}} className="font-bold">
                    {`${name === 'income' ? 'Income' : 'Expenses'}: ${settings.currency}${Number(value).toFixed(2)}`}
                </span>
            </div>
          )} />}
        />
        <Legend />
        <Bar dataKey="income" fill="var(--color-income)" radius={[4, 4, 0, 0]} />
        <Line type="monotone" dataKey="expenses" stroke="var(--color-expenses)" strokeWidth={2} dot={false} />
      </ComposedChart>
    </ChartContainer>
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline">Income vs. Expenses</CardTitle>
        <CardDescription>
          Visualize your financial performance over time.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="custom">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <TabsList>
              <TabsTrigger value="monthly">12 Months</TabsTrigger>
              <TabsTrigger value="custom">Custom Range</TabsTrigger>
            </TabsList>
            <div className="hidden lg:block">
              <DateRangePicker date={customRange} onDateChange={setCustomRange} />
            </div>
          </div>
          <div className="mt-4">
            <div className="lg:hidden mb-4">
                <DateRangePicker date={customRange} onDateChange={setCustomRange} />
            </div>
            <TabsContent value="monthly">{renderChart(monthlyData)}</TabsContent>
            <TabsContent value="custom">{renderChart(customData)}</TabsContent>
          </div>
        </Tabs>
      </CardContent>
    </Card>
  );
}
