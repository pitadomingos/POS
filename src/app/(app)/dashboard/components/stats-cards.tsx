"use client";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { DollarSign, Package, ShoppingCart } from 'lucide-react';
import type { Sale, Product } from '@/lib/types';
import {
  isSameDay,
  startOfToday,
} from 'date-fns';
import { useSettings } from '@/contexts/settings-context';


type StatsCardsProps = {
  sales: Sale[];
  products: Product[];
};

export default function StatsCards({ sales, products }: StatsCardsProps) {
  const { settings } = useSettings();
  const totalRevenue = sales.reduce((acc, sale) => acc + sale.total, 0);
  const todaySales = sales.filter((sale) =>
    isSameDay(new Date(sale.date), startOfToday())
  );
  const todaysRevenue = todaySales.reduce((acc, sale) => acc + sale.total, 0);

  const stats = [
    {
      title: 'Total Revenue',
      value: `${settings.currency}${totalRevenue.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`,
      icon: DollarSign,
      description: 'All-time sales revenue',
    },
    {
      title: 'Today\'s Sales',
      value: `${settings.currency}${todaysRevenue.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`,
      icon: ShoppingCart,
      description: `${todaySales.length} transactions today`,
    },
    {
      title: 'Total Products',
      value: products.length,
      icon: Package,
      description: 'Number of unique products',
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {stats.map((stat) => (
        <Card key={stat.title}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
            <stat.icon className="h-4 w-4 text-muted-foreground" />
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
