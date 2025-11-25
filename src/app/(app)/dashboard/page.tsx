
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
    // --- Product Sales & Last Sale Date Calculation ---
    const productSales = new Map<string, number>();
    const productLastSale = new Map<string, Date>();
    
    // Sort sales by date once to get the most recent sales first
    const sortedSales = [...sales].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    sortedSales.forEach(sale => {
      sale.items.forEach(item => {
        // Aggregate total quantity sold for fast-moving calculation
        productSales.set(item.id, (productSales.get(item.id) || 0) + item.quantity);
        
        // Since sales are sorted descending, the first time we see a product, it's its last sale date
        if (!productLastSale.has(item.id)) {
          productLastSale.set(item.id, new Date(sale.date));
        }
      });
    });

    // --- Fast-Moving Products ---
    const fastMoving = [...products]
      .map(p => ({
        ...p,
        totalSold: productSales.get(p.id) || 0,
      }))
      .filter(p => p.totalSold > 0)
      .sort((a, b) => b.totalSold - a.totalSold)
      .slice(0, 5);

    // --- Aging Products ---
    const ninetyDaysAgo = subDays(new Date(), 90);
    const aging = products
      .map(p => ({
        ...p,
        lastSaleDate: productLastSale.get(p.id) || null
      }))
      .filter(p => !p.lastSaleDate || new Date(p.lastSaleDate) < ninetyDaysAgo)
      .sort((a, b) => (a.lastSaleDate ? new Date(a.lastSaleDate).getTime() : 0) - (b.lastSaleDate ? new Date(b.lastSaleDate).getTime() : 0))
      .slice(0, 10);

    return {
      fastMovingProducts: fastMoving,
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
