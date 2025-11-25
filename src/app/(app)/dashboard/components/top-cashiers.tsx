import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { useSettings } from '@/contexts/settings-context';
import type { Sale, User } from '@/lib/types';
import { Trophy, Crown, Medal } from 'lucide-react';
import { useMemo } from 'react';

interface TopCashiersProps {
  sales: Sale[];
  users: User[];
}

export default function TopCashiers({ sales, users }: TopCashiersProps) {
  const { settings } = useSettings();
  const cashiers = users.filter(u => u.role === 'cashier');
  
  const topCashiers = useMemo(() => {
    const cashierSales = new Map<string, number>();
    sales.forEach(sale => {
      cashierSales.set(sale.cashierId, (cashierSales.get(sale.cashierId) || 0) + sale.total);
    });

    return cashiers
      .map(cashier => ({
        ...cashier,
        totalSales: cashierSales.get(cashier.id) || 0,
      }))
      .sort((a, b) => b.totalSales - a.totalSales)
      .slice(0, 3);
  }, [sales, cashiers]);

  const rankIcons = [
    <Crown key="1" className="w-6 h-6 text-yellow-500" />,
    <Trophy key="2" className="w-6 h-6 text-slate-400" />,
    <Medal key="3" className="w-6 h-6 text-amber-700" />,
  ];

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Trophy className="w-6 h-6 text-primary" />
          <CardTitle className="font-headline">Top Performing Cashiers</CardTitle>
        </div>
        <CardDescription>
          Ranked by total sales value.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {topCashiers.length > 0 ? (
          <div className="space-y-4">
            {topCashiers.map((cashier, index) => (
              <div key={cashier.id} className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  {rankIcons[index]}
                  <span className="font-semibold">{cashier.name}</span>
                </div>
                <div className="font-bold text-lg">
                  {settings.currency}{cashier.totalSales.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </div>
              </div>
            ))}
          </div>
        ) : (
           <div className="text-center text-muted-foreground py-8">
            <p>No sales data available to rank cashiers.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
