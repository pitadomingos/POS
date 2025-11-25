
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { TrendingUp, TrendingDown, CalendarOff } from 'lucide-react';
import type { Product } from '@/lib/types';
import Image from 'next/image';
import { formatDistanceToNow, format } from 'date-fns';

interface ProductPerformanceProps {
  fastMovingProducts: Product[];
  agingProducts: Product[];
}

export default function ProductPerformance({ fastMovingProducts, agingProducts }: ProductPerformanceProps) {
  
  const ProductList = ({ products, isAging = false }: { products: Product[], isAging?: boolean }) => (
    <ScrollArea className="h-64">
      <div className="space-y-4">
        {products.map(product => (
          <div key={product.id} className="flex items-center gap-4">
             <Image
                src={product.imageUrl}
                alt={product.name}
                width={40}
                height={40}
                className="rounded-md object-cover"
                data-ai-hint={product.imageHint}
              />
            <div className="flex-grow">
              <p className="font-semibold">{product.name}</p>
              {isAging && (
                <div className="text-xs text-muted-foreground flex items-center gap-1.5">
                  <CalendarOff className="w-3 h-3" />
                  {product.lastSaleDate ? (
                    <span>
                      Last sold: <span className="font-medium">{formatDistanceToNow(new Date(product.lastSaleDate), { addSuffix: true })}</span>
                      <span className="hidden md:inline"> ({format(new Date(product.lastSaleDate), 'MMM d, yyyy')})</span>
                    </span>
                  ) : (
                    <span>Never sold</span>
                  )}
                </div>
              )}
               <p className="text-xs text-muted-foreground">{product.barcode}</p>
            </div>
          </div>
        ))}
      </div>
    </ScrollArea>
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline">Product Performance</CardTitle>
        <CardDescription>
          Insights into your best-selling and slowest-moving items.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="fast-moving">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="fast-moving">
                <TrendingUp className="mr-2 h-4 w-4"/> Fast Moving
            </TabsTrigger>
            <TabsTrigger value="aging">
                <TrendingDown className="mr-2 h-4 w-4"/> Aging Products
            </TabsTrigger>
          </TabsList>
          <TabsContent value="fast-moving" className="mt-4">
             {fastMovingProducts.length > 0 ? (
                <ProductList products={fastMovingProducts} />
             ) : (
                <div className="text-center text-muted-foreground py-8">
                    <p>No sales data to determine fast-moving products.</p>
                </div>
             )}
          </TabsContent>
          <TabsContent value="aging" className="mt-4">
              {agingProducts.length > 0 ? (
                <ProductList products={agingProducts} isAging={true} />
             ) : (
                <div className="text-center text-muted-foreground py-8">
                    <p>No aging products found (not sold in 90+ days).</p>
                </div>
             )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
