
"use client";

import { useState, useMemo } from 'react';
import Image from 'next/image';
import { products } from '@/lib/data';
import { useCart } from '@/hooks/use-cart';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ScanLine, FileClock, LogOut, PlayCircle } from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useSettings } from '@/contexts/settings-context';
import { SalesHistoryDialog } from './sales-history-dialog';
import { sales } from '@/lib/data';
import { useAuth } from '@/contexts/auth-context';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';

interface PosGridProps {
  onOpenEndOfDay: () => void;
  onOpenStartShift: () => void;
}

function ProductSearch({ onBarcodeScan }: { onBarcodeScan: (barcode: string) => void }) {
  const [filter, setFilter] = useState('');

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      const barcode = e.currentTarget.value;
      onBarcodeScan(barcode);
      e.currentTarget.value = '';
    }
  };

  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(filter.toLowerCase()) ||
    product.barcode.includes(filter)
  );

  return {
    filter,
    setFilter,
    handleKeyDown,
    filteredProducts
  };
}

export default function PosGrid({ onOpenEndOfDay, onOpenStartShift }: PosGridProps) {
  const { addItem } = useCart();
  const { settings } = useSettings();
  const { toast } = useToast();
  const [isSalesHistoryOpen, setIsSalesHistoryOpen] = useState(false);
  const { user, role } = useAuth();
  
  const handleAddItem = (product: (typeof products)[0]) => {
    if (product.stock <= 0) {
      toast({
        variant: 'destructive',
        title: 'Out of Stock',
        description: `${product.name} is currently out of stock.`,
      });
      return;
    }
    addItem(product);
  };

  const handleBarcodeScan = (barcode: string) => {
    const product = products.find(p => p.barcode === barcode);
    if (product) {
      handleAddItem(product);
      setFilter('');
    } else {
      toast({
        variant: "destructive",
        title: "Product Not Found",
        description: `No product found with barcode ${barcode}.`,
      });
    }
  };

  const { filter, setFilter, filteredProducts } = ProductSearch({ onBarcodeScan: handleBarcodeScan });

  const displayedSales = useMemo(() => {
    if (!user) return [];
    if (user.role === 'admin' || user.role === 'supervisor') {
      return sales;
    }
    if (user.role === 'cashier') {
      return sales.filter(sale => sale.cashierId === user.id);
    }
    return [];
  }, [user]);

  const showShiftButtons = role === 'supervisor' || role === 'admin';


  return (
    <>
    <div className="flex flex-col h-full bg-card rounded-lg border">
      <div className="p-4 border-b flex items-center gap-4 flex-wrap">
         <div className="relative flex-grow min-w-[200px]">
            <ScanLine className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground"/>
            <Input
                placeholder="Search products or scan barcode..."
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                onKeyDown={(e) => {
                   if (e.key === 'Enter') {
                    handleBarcodeScan(e.currentTarget.value)
                    setFilter('');
                   }
                }}
                className="pl-10 text-base"
            />
         </div>
         <div className="flex gap-2 flex-wrap">
            <Button variant="outline" onClick={() => setIsSalesHistoryOpen(true)}>
                <FileClock className="mr-2 h-4 w-4"/>
                View Sales
            </Button>
            {(role === 'cashier' || role === 'supervisor' || role === 'admin') && (
              <Button variant="secondary" onClick={onOpenEndOfDay}>
                <LogOut className="mr-2 h-4 w-4"/>
                End of Day
              </Button>
            )}
             {showShiftButtons && (
              <Button variant="secondary" onClick={onOpenStartShift}>
                  <PlayCircle className="mr-2 h-4 w-4"/>
                  Start Shift
              </Button>
            )}
         </div>
      </div>
       <ScrollArea className="flex-1">
        <Table>
          <TableHeader className="sticky top-0 bg-card z-10">
            <TableRow>
              <TableHead className="w-[60%]">Product</TableHead>
              <TableHead>Category</TableHead>
              <TableHead className="text-right">Price</TableHead>
              <TableHead className="text-right">Stock</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredProducts.map(product => (
              <TableRow 
                key={product.id} 
                onClick={() => handleAddItem(product)} 
                className={product.stock <= 0 ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
              >
                <TableCell>
                  <div className="flex items-center gap-4">
                    <Image
                      src={product.imageUrl}
                      alt={product.name}
                      width={48}
                      height={48}
                      className="rounded-md object-cover"
                      data-ai-hint={product.imageHint}
                    />
                    <div className="flex flex-col">
                        <span className="font-medium text-base">{product.name}</span>
                        {product.stock <= 0 && (
                            <Badge variant="destructive" className="w-fit mt-1">No Stock</Badge>
                        )}
                    </div>
                  </div>
                </TableCell>
                <TableCell className="text-muted-foreground">{product.category}</TableCell>
                <TableCell className="text-right font-mono text-base">{settings.currency}{product.price.toFixed(2)}</TableCell>
                <TableCell className="text-right font-mono text-base">{product.stock}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </ScrollArea>
    </div>
    <SalesHistoryDialog 
        isOpen={isSalesHistoryOpen} 
        onOpenChange={setIsSalesHistoryOpen}
        sales={displayedSales}
    />
    </>
  );
}
