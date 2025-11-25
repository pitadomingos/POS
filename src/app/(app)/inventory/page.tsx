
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
import { Barcode, PackagePlus, ScanLine, XCircle, CheckCircle2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import Image from 'next/image';

const LOW_STOCK_THRESHOLD = 10;

function RestockForm({ onRestock }: { onRestock: (barcode: string, quantity: number) => void }) {
  const [restockBarcode, setRestockBarcode] = useState('');
  const [restockQuantity, setRestockQuantity] = useState(1);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onRestock(restockBarcode, restockQuantity);
    setRestockBarcode('');
    setRestockQuantity(1);
  };
  
  return (
    <form onSubmit={handleSubmit} className="space-y-4">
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
  )
}


export default function InventoryPage() {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [filter, setFilter] = useState('');
  const { toast } = useToast();

  const handleRestock = (barcode: string, quantity: number) => {
    const productIndex = products.findIndex(p => p.barcode === barcode);

    if (productIndex > -1) {
      const updatedProducts = [...products];
      const product = updatedProducts[productIndex];

      if (product.reorderDisabled) {
        toast({
          variant: "destructive",
          title: "Reordering Disabled",
          description: `Reordering for ${product.name} is disabled as it is an aging product.`,
        });
        return;
      }
      
      product.stock += quantity;
      setProducts(updatedProducts);
      toast({
        title: "Stock Updated",
        description: `${quantity} units added to ${product.name}. New stock: ${product.stock}.`,
      });
    } else {
      toast({
        variant: "destructive",
        title: "Product Not Found",
        description: `No product found with barcode ${barcode}.`,
      });
    }
  };

  const getStockStatus = (product: Product) => {
    if (product.stock === 0) return 'Out of Stock';
    const minStock = product.minStock || LOW_STOCK_THRESHOLD;
    if (product.stock < minStock) return 'Low Stock';
    return 'In Stock';
  };

  const getReorderStatus = (product: Product) => {
    if (product.reorderDisabled) {
      return { text: 'Disabled', icon: XCircle, color: 'text-destructive' };
    }
    const minStock = product.minStock || LOW_STOCK_THRESHOLD;
    if (product.stock < minStock) {
       return { text: 'Needed', icon: XCircle, color: 'text-destructive' };
    }
    return { text: 'Not Needed', icon: CheckCircle2, color: 'text-green-500' };
  }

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
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Reorder</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredProducts.map(product => {
                      const stockStatus = getStockStatus(product);
                      const reorderStatus = getReorderStatus(product);
                      return (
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
                        <TableCell>
                          <div className="flex items-baseline gap-2">
                             <span className="font-mono text-lg">{product.stock}</span>
                             <span className="text-xs text-muted-foreground">/ {product.maxStock || 'N/A'}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          {stockStatus === 'Out of Stock' ? (
                            <Badge variant="destructive">Out of Stock</Badge>
                          ) : stockStatus === 'Low Stock' ? (
                            <Badge variant="outline" className="text-destructive border-destructive">Low Stock</Badge>
                          ) : (
                            <Badge variant="secondary">In Stock</Badge>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className={`flex items-center justify-end gap-1 font-medium ${reorderStatus.color}`}>
                             <reorderStatus.icon className="w-4 h-4"/>
                            <span>{reorderStatus.text}</span>
                          </div>
                        </TableCell>
                      </TableRow>
                    )})}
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
              <RestockForm onRestock={handleRestock} />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
