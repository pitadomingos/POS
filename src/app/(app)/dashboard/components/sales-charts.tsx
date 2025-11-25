"use client";

import { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import {
  format,
  startOfToday,
  eachDayOfInterval,
  eachWeekOfInterval,
  eachMonthOfInterval,
  subDays,
  isWithinInterval,
} from 'date-fns';
import type { Sale } from '@/lib/types';
import { ChartContainer, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart';
import { DateRangePicker } from '@/components/ui/date-range-picker';
import type { DateRange } from 'react-day-picker';
import { useSettings } from '@/contexts/settings-context';

type SalesChartsProps = {
  sales: Sale[];
};

type ChartData = {
  name: string;
  total: number;
}[];

const chartConfig = {
  total: {
    label: "Sales",
    color: "hsl(var(--primary))",
  },
} satisfies ChartConfig;

function processSalesData(sales: Sale[], period: 'day' | 'week' | 'month', range: Interval): ChartData {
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
    const total = salesInInterval.reduce((acc, sale) => acc + sale.total, 0);

    return {
      name: format(intervalStart, formatString),
      total: total,
    };
  });
}

export default function SalesCharts({ sales }: SalesChartsProps) {
  const { settings } = useSettings();
  const today = startOfToday();
  const [customRange, setCustomRange] = useState<DateRange | undefined>({ from: subDays(today, 29), to: today });

  const dailyData = processSalesData(sales, 'day', { start: subDays(today, 6), end: today });
  const weeklyData = processSalesData(sales, 'week', { start: subDays(today, 35), end: today });
  const monthlyData = processSalesData(sales, 'month', { start: subDays(today, 365), end: today });
  const customData = customRange?.from && customRange.to ? processSalesData(sales, 'day', { start: customRange.from, end: customRange.to }) : [];

  const renderChart = (data: ChartData) => (
    <ChartContainer config={chartConfig} className="min-h-[200px] w-full h-[350px]">
      <BarChart data={data} accessibilityLayer>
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
              <span className="font-bold">{`${settings.currency}${Number(value).toFixed(2)}`}</span>
            </div>
          )} />}
        />
        <Bar dataKey="total" fill="var(--color-total)" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ChartContainer>
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline">Sales Trends</CardTitle>
        <CardDescription>
          Visualize your sales performance over different periods.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="daily">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <TabsList>
              <TabsTrigger value="daily">Daily</TabsTrigger>
              <TabsTrigger value="weekly">Weekly</TabsTrigger>
              <TabsTrigger value="monthly">Monthly</TabsTrigger>
              <TabsTrigger value="custom">Custom</TabsTrigger>
            </TabsList>
            <div className="hidden lg:block">
              <DateRangePicker date={customRange} onDateChange={setCustomRange} />
            </div>
          </div>
          <div className="mt-4">
            <div className="lg:hidden mb-4">
                <DateRangePicker date={customRange} onDateChange={setCustomRange} />
            </div>
            <TabsContent value="daily">{renderChart(dailyData)}</TabsContent>
            <TabsContent value="weekly">{renderChart(weeklyData)}</TabsContent>
            <TabsContent value="monthly">{renderChart(monthlyData)}</TabsContent>
            <TabsContent value="custom">{renderChart(customData)}</TabsContent>
          </div>
        </Tabs>
      </CardContent>
    </Card>
  );
}
