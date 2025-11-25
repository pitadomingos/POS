
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Sun, DollarSign, ShoppingCart, CreditCard, Landmark, HandCoins } from 'lucide-react';
import type { Sale } from '@/lib/types';
import { useSettings } from '@/contexts/settings-context';
import { useMemo } from 'react';

interface DailySummaryProps {
  sales: Sale[];
}

export default function DailySummary({ sales }: DailySummaryProps) {
  const { settings } = useSettings();

  const summary = useMemo(() => {
    const totalSales = sales.reduce((acc, sale) => acc + sale.total, 0);
    const numTransactions = sales.length;
    const cashSales = sales.filter(s => s.paymentMethod === 'cash').reduce((acc, s) => acc + s.total, 0);
    const cardSales = sales.filter(s => s.paymentMethod === 'credit').reduce((acc, s) => acc + s.total, 0);
    const onCreditSales = sales.filter(s => s.paymentMethod === 'on_credit').reduce((acc, s) => acc + s.total, 0);

    return {
      totalSales,
      numTransactions,
      cashSales,
      cardSales,
      onCreditSales,
    };
  }, [sales]);

  const summaryItems = [
    { icon: DollarSign, label: 'Total Sales', value: `${settings.currency}${summary.totalSales.toFixed(2)}` },
    { icon: ShoppingCart, label: 'Transactions', value: summary.numTransactions },
    { icon: HandCoins, label: 'Cash Sales', value: `${settings.currency}${summary.cashSales.toFixed(2)}` },
    { icon: CreditCard, label: 'Card Sales', value: `${settings.currency}${summary.cardSales.toFixed(2)}` },
    { icon: Landmark, label: 'On Credit Sales', value: `${settings.currency}${summary.onCreditSales.toFixed(2)}` },
  ];

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Sun className="w-6 h-6 text-primary" />
          <CardTitle className="font-headline">Daily Summary</CardTitle>
        </div>
        <CardDescription>
          A snapshot of today's performance for end-of-day reporting.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {summary.numTransactions > 0 ? (
          <div className="space-y-4">
            {summaryItems.map((item) => (
              <div key={item.label} className="flex items-center justify-between">
                <div className="flex items-center gap-3 text-muted-foreground">
                  <item.icon className="h-5 w-5" />
                  <p className="text-sm font-medium">{item.label}</p>
                </div>
                <p className="font-semibold text-lg">{item.value}</p>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center text-muted-foreground py-8">
            <p>No sales recorded today.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
