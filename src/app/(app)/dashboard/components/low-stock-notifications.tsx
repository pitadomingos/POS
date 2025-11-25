import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { AlertTriangle, PackageCheck } from 'lucide-react';
import type { Product } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';

interface LowStockNotificationsProps {
  products: Product[];
}

const DEFAULT_LOW_STOCK_THRESHOLD = 10;

export default function LowStockNotifications({ products }: LowStockNotificationsProps) {
  const lowStockProducts = products.filter(p => p.stock > 0 && p.stock < (p.minStock || DEFAULT_LOW_STOCK_THRESHOLD));
  const outOfStockProducts = products.filter(p => p.stock === 0);

  const allAlerts = [...outOfStockProducts, ...lowStockProducts];

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-6 h-6 text-destructive" />
          <CardTitle className="font-headline">Low Stock Alerts</CardTitle>
        </div>
        <CardDescription>
          Products that need your attention for restocking.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-64">
          {allAlerts.length > 0 ? (
            <div className="space-y-4">
              {allAlerts.map(product => (
                <div key={product.id} className="flex items-center justify-between gap-4">
                  <div className="font-medium">{product.name}</div>
                  {product.stock === 0 ? (
                     <Badge variant="destructive">Out of Stock</Badge>
                  ): (
                    <Badge variant="outline" className="text-destructive border-destructive">
                      {product.stock} left
                    </Badge>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground py-12">
              <PackageCheck className="h-12 w-12 mb-4"/>
              <p className="font-semibold">All products are well-stocked.</p>
              <p className="text-sm">No low stock alerts at this time.</p>
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
