"use client";

import { useState } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { products as initialProducts } from '@/lib/data';
import type { Product } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import { Barcode, PackagePlus, ScanLine } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import Image from 'next/image';

const LOW_STOCK_THRESHOLD = 10;

export default function InventoryPage() {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [filter, setFilter] = useState('');
  const [restockBarcode, setRestockBarcode] = useState('');
  const [restockQuantity, setRestockQuantity] = useState(1);
  const { toast } = useToast();

  const handleRestock = (e: React.FormEvent) => {
    e.preventDefault();
    const productIndex = products.findIndex(p => p.barcode === restockBarcode);

    if (productIndex > -1) {
      const updatedProducts = [...products];
      const product = updatedProducts[productIndex];
      product.stock += restockQuantity;
      setProducts(updatedProducts);
      toast({
        title: "Stock Updated",
        description: `${restockQuantity} units added to ${product.name}. New stock: ${product.stock}.`,
      });
      setRestockBarcode('');
      setRestockQuantity(1);
    } else {
      toast({
        variant: "destructive",
        title: "Product Not Found",
        description: `No product found with barcode ${restockBarcode}.`,
      });
    }
  };

  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(filter.toLowerCase()) ||
    product.barcode.includes(filter)
  ).sort((a,b) => a.stock - b.stock);

  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-3xl font-bold font-headline tracking-tight">
          Inventory Tracking
        </h1>
        <p className="text-muted-foreground">
          Monitor stock levels and restock products.
        </p>
      </header>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
               <Input
                  placeholder="Filter products by name or barcode..."
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                />
            </CardHeader>
            <CardContent>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Product</TableHead>
                      <TableHead>Stock Level</TableHead>
                      <TableHead className="text-right">Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredProducts.map(product => (
                      <TableRow key={product.id}>
                        <TableCell>
                           <div className="flex items-center gap-3">
                            <Image
                              src={product.imageUrl}
                              alt={product.name}
                              width={40}
                              height={40}
                              className="rounded-md object-cover"
                              data-ai-hint={product.imageHint}
                            />
                            <div>
                                <div className="font-medium">{product.name}</div>
                                <div className="text-xs text-muted-foreground flex items-center gap-1">
                                    <Barcode className="w-3 h-3"/> {product.barcode}
                                </div>
                            </div>
                           </div>
                        </TableCell>
                        <TableCell className="font-mono text-lg">{product.stock}</TableCell>
                        <TableCell className="text-right">
                          {product.stock === 0 ? (
                            <Badge variant="destructive">Out of Stock</Badge>
                          ) : product.stock < LOW_STOCK_THRESHOLD ? (
                            <Badge variant="outline" className="text-destructive border-destructive">Low Stock</Badge>
                          ) : (
                            <Badge variant="secondary">In Stock</Badge>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </div>
        
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle className="font-headline flex items-center gap-2">
                <PackagePlus />
                Restock Products
              </CardTitle>
              <CardDescription>
                Scan a barcode and enter the quantity to add to inventory.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleRestock} className="space-y-4">
                <div className="relative">
                  <ScanLine className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground"/>
                  <Input
                    placeholder="Scan product barcode"
                    value={restockBarcode}
                    onChange={(e) => setRestockBarcode(e.target.value)}
                    className="pl-10"
                    required
                  />
                </div>
                <Input
                  type="number"
                  placeholder="Quantity"
                  value={restockQuantity}
                  onChange={(e) => setRestockQuantity(Number(e.target.value))}
                  min="1"
                  required
                />
                <Button type="submit" className="w-full">
                  Add to Stock
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
