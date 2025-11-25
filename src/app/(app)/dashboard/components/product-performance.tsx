

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { TrendingUp, TrendingDown, CalendarOff, PackageX } from 'lucide-react';
import type { Product } from '@/lib/types';
import Image from 'next/image';
import { formatDistanceToNow, format } from 'date-fns';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { useSettings } from '@/contexts/settings-context';


interface ProductPerformanceProps {
  fastMovingProducts: (Product & { totalSold: number })[];
  agingProducts: Product[];
}

export default function ProductPerformance({ fastMovingProducts, agingProducts }: ProductPerformanceProps) {
  const { settings } = useSettings();

  const AgingProductTable = ({ products }: { products: Product[] }) => (
    <ScrollArea className="h-72">
      <Table>
        <TableHeader className="sticky top-0 bg-card z-10">
          <TableRow>
            <TableHead className="w-[40%]">Product</TableHead>
            <TableHead>Last Sold</TableHead>
            <TableHead className="text-right">Stock Qty</TableHead>
            <TableHead className="text-right">Total Cost</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {products.map(product => (
            <TableRow key={product.id}>
              <TableCell>
                <div className="flex items-center gap-4">
                  <Image
                      src={product.imageUrl}
                      alt={product.name}
                      width={40}
                      height={40}
                      className="rounded-md object-cover"
                      data-ai-hint={product.imageHint}
                    />
                  <div>
                    <p className="font-semibold">{product.name}</p>
                    <p className="text-xs text-muted-foreground">{product.barcode}</p>
                  </div>
                </div>
              </TableCell>
              <TableCell>
                 <div className="text-xs text-muted-foreground flex items-center gap-1.5">
                  <CalendarOff className="w-3 h-3" />
                  {product.lastSaleDate ? (
                    <span>
                      <span className="font-medium">{formatDistanceToNow(new Date(product.lastSaleDate), { addSuffix: true })}</span>
                      <br/>
                      <span className="hidden md:inline">({format(new Date(product.lastSaleDate), 'MMM d, yyyy')})</span>
                    </span>
                  ) : (
                    <span>Never sold</span>
                  )}
                </div>
              </TableCell>
              <TableCell className="text-right font-mono">{product.stock}</TableCell>
              <TableCell className="text-right font-mono">{settings.currency}{(product.stock * product.price).toFixed(2)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </ScrollArea>
  );

  const FastMovingProductTable = ({ products }: { products: (Product & { totalSold: number })[] }) => (
      <ScrollArea className="h-72">
      <Table>
        <TableHeader className="sticky top-0 bg-card z-10">
          <TableRow>
            <TableHead className="w-[40%]">Product</TableHead>
            <TableHead className="text-right">Qty Sold</TableHead>
            <TableHead className="text-right">Stock Qty</TableHead>
            <TableHead className="text-right">Total Cost</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {products.map(product => (
            <TableRow key={product.id}>
              <TableCell>
                <div className="flex items-center gap-4">
                  <Image
                      src={product.imageUrl}
                      alt={product.name}
                      width={40}
                      height={40}
                      className="rounded-md object-cover"
                      data-ai-hint={product.imageHint}
                    />
                  <div>
                    <p className="font-semibold">{product.name}</p>
                    <p className="text-xs text-muted-foreground">{product.barcode}</p>
                  </div>
                </div>
              </TableCell>
              <TableCell className="text-right font-mono font-bold text-lg">{product.totalSold}</TableCell>
              <TableCell className="text-right font-mono">{product.stock}</TableCell>
              <TableCell className="text-right font-mono">{settings.currency}{(product.stock * product.price).toFixed(2)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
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
                <FastMovingProductTable products={fastMovingProducts} />
             ) : (
                <div className="text-center text-muted-foreground py-12 flex flex-col items-center justify-center h-full">
                    <TrendingUp className="h-12 w-12 mb-4"/>
                    <p className="font-semibold">No sales data available.</p>
                    <p className="text-sm">Fast-moving products will appear here once sales are recorded.</p>
                </div>
             )}
          </TabsContent>
          <TabsContent value="aging" className="mt-4">
              {agingProducts.length > 0 ? (
                <AgingProductTable products={agingProducts} />
             ) : (
                <div className="text-center text-muted-foreground py-12 flex flex-col items-center justify-center h-full">
                    <PackageX className="h-12 w-12 mb-4"/>
                    <p className="font-semibold">No aging products found.</p>
                    <p className="text-sm">Products not sold in over 90 days will appear here.</p>
                </div>
             )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
