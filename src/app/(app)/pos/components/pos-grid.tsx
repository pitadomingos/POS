"use client";

import { useState } from 'react';
import Image from 'next/image';
import { products } from '@/lib/data';
import { useCart } from '@/hooks/use-cart';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Card,
  CardContent,
} from '@/components/ui/card';
import { ScanLine } from 'lucide-react';

export default function PosGrid() {
  const [filter, setFilter] = useState('');
  const { addItem } = useCart();

  const handleBarcodeScan = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      const barcode = e.currentTarget.value;
      const product = products.find(p => p.barcode === barcode);
      if (product) {
        addItem(product);
        e.currentTarget.value = '';
        setFilter('');
      } else {
        // Handle not found case, maybe with a toast
      }
    }
  };

  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(filter.toLowerCase())
  );

  return (
    <div className="flex flex-col h-full bg-card rounded-lg border">
      <div className="p-4 border-b">
         <div className="relative">
            <ScanLine className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground"/>
            <Input
                placeholder="Search products or scan barcode..."
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                onKeyDown={handleBarcodeScan}
                className="pl-10"
            />
         </div>
      </div>
      <ScrollArea className="flex-1">
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 p-4">
          {filteredProducts.map(product => (
            <Card
              key={product.id}
              onClick={() => addItem(product)}
              className="cursor-pointer hover:border-primary transition-colors flex flex-col overflow-hidden group"
            >
              <div className="relative aspect-square w-full">
                <Image
                  src={product.imageUrl}
                  alt={product.name}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform"
                  data-ai-hint={product.imageHint}
                />
              </div>
              <CardContent className="p-3 flex-1 flex flex-col justify-between">
                <h3 className="font-semibold text-sm truncate">{product.name}</h3>
                <p className="text-sm text-muted-foreground font-mono">
                    ${product.price.toFixed(2)}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}
