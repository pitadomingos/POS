"use client";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { DollarSign, TrendingDown, TrendingUp, HandCoins, Landmark } from 'lucide-react';
import { useSettings } from '@/contexts/settings-context';


type FinancialStatsCardsProps = {
  totalIncome: number;
  totalExpenses: number;
};

export default function FinancialStatsCards({ totalIncome, totalExpenses }: FinancialStatsCardsProps) {
  const { settings } = useSettings();
  const balance = totalIncome - totalExpenses;

  const stats = [
    {
      title: 'Total Income',
      value: `${settings.currency}${totalIncome.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`,
      icon: TrendingUp,
      description: 'All sales revenue plus other income',
    },
    {
      title: 'Total Expenses',
      value: `${settings.currency}${totalExpenses.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`,
      icon: TrendingDown,
      description: 'All-time operational costs',
    },
    {
      title: 'Net Balance',
      value: `${settings.currency}${balance.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`,
      icon: balance >= 0 ? Landmark : HandCoins,
      description: 'Income minus expenses',
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {stats.map((stat) => (
        <Card key={stat.title}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
            <stat.icon className={`h-4 w-4 text-muted-foreground ${
                stat.title === 'Total Income' ? 'text-green-500' 
                : stat.title === 'Total Expenses' ? 'text-destructive'
                : balance >= 0 ? 'text-green-500' : 'text-destructive'
            }`} />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stat.value}</div>
            <p className="text-xs text-muted-foreground">{stat.description}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
