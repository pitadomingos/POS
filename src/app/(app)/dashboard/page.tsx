import AiInsights from './components/ai-insights';
import SalesCharts from './components/sales-charts';
import StatsCards from './components/stats-cards';
import LowStockNotifications from './components/low-stock-notifications';
import AdminLogs from './components/admin-logs';
import { sales, products } from '@/lib/data';

export default function DashboardPage() {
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
        <div className="lg:col-span-2">
          <SalesCharts sales={sales} />
        </div>
        <div className="lg:col-span-1">
          <AiInsights sales={sales} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <LowStockNotifications products={products} />
        <AdminLogs />
      </div>
    </div>
  );
}
