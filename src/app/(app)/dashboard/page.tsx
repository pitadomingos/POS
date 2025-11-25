
'use client';

import { useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/auth-context';
import AiInsights from './components/ai-insights';
import SalesCharts from './components/sales-charts';
import StatsCards from './components/stats-cards';
import LowStockNotifications from './components/low-stock-notifications';
import AdminLogs from './components/admin-logs';
import TopCashiers from './components/top-cashiers';
import ProductPerformance from './components/product-performance';
import { sales, products, users } from '@/lib/data';
import { Skeleton } from '@/components/ui/skeleton';
import { subDays } from 'date-fns';
import type { Product, Sale } from '@/lib/types';


export default function DashboardPage() {
  const { role } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (role === 'cashier') {
      router.replace('/pos');
    } else if (role === 'storeman') {
      router.replace('/inventory');
    }
  }, [role, router]);

  const { fastMovingProducts, agingProducts } = useMemo(() => {
    // Fast-moving products
    const productSales = new Map<string, number>();
    sales.forEach(sale => {
      sale.items.forEach(item => {
        productSales.set(item.id, (productSales.get(item.id) || 0) + item.quantity);
      });
    });
    const sortedProducts = [...products]
      .sort((a, b) => (productSales.get(b.id) || 0) - (productSales.get(a.id) || 0));

    // Aging products
    const ninetyDaysAgo = subDays(new Date(), 90);
    const recentSalesProductIds = new Set(
      sales
        .filter(sale => new Date(sale.date) > ninetyDaysAgo)
        .flatMap(sale => sale.items.map(item => item.id))
    );
    const aging = products
      .filter(p => !recentSalesProductIds.has(p.id))
      .slice(0, 10);

    return {
      fastMovingProducts: sortedProducts.slice(0, 5),
      agingProducts: aging,
    };
  }, []);

  // Render a loading state or nothing while redirecting
  if (role !== 'admin') {
    return (
        <div className="flex flex-col gap-6">
        <header>
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-64 mt-2" />
        </header>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Skeleton className="h-28"/>
            <Skeleton className="h-28"/>
            <Skeleton className="h-28"/>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
                <Skeleton className="h-96"/>
            </div>
            <div className="lg:col-span-1">
                <Skeleton className="h-96"/>
            </div>
        </div>
      </div>
    );
  }

  // Render dashboard for admin
  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-3xl font-bold font-headline tracking-tight">
          Dashboard
        </h1>
        <p className="text-muted-foreground">
          Welcome back! Here's your sales overview.
        </p>
      </header>

      <StatsCards sales={sales} products={products} />
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <TopCashiers sales={sales} users={users} />
        <LowStockNotifications products={products} />
        <AiInsights sales={sales} />
      </div>

      <div className="grid grid-cols-1 gap-6">
          <SalesCharts sales={sales} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ProductPerformance 
          fastMovingProducts={fastMovingProducts} 
          agingProducts={agingProducts}
        />
        <AdminLogs />
      </div>
    </div>
  );
}
