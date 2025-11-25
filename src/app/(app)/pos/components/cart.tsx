
"use client";

import Image from "next/image";
import { useCart } from "@/hooks/use-cart";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Trash2, ShoppingCart, FileText, DollarSign } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { CheckoutDialog } from "./checkout-dialog";
import { useState } from "react";
import type { Sale, CreditClient } from "@/lib/types";
import { useSettings } from "@/contexts/settings-context";


interface CartProps {
  creditClients: CreditClient[];
}

export default function Cart({ creditClients }: CartProps) {
  const { items, removeItem, updateQuantity, clearCart, total, itemCount } = useCart();
  const { settings } = useSettings();
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [checkoutMode, setCheckoutMode] = useState<'sale' | 'quotation'>('sale');

  const handleOpenCheckout = (mode: 'sale' | 'quotation') => {
    if (items.length > 0) {
      setCheckoutMode(mode);
      setIsCheckoutOpen(true);
    }
  };

  const handleSaleComplete = (saleDetails: Partial<Sale>) => {
    // In a real app, you would save this to a database
    console.log("Sale/Quotation Complete:", saleDetails);
    clearCart();
    setIsCheckoutOpen(false);
  }

  return (
    <>
      <Card className="flex flex-col h-full">
        <CardHeader>
          <CardTitle className="font-headline flex justify-between items-center">
            <span>Current Sale</span>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                  <Button variant="ghost" size="icon" disabled={items.length === 0} title="Clear all items from cart">
                      <Trash2 className="h-4 w-4 text-destructive"/>
                  </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                  <AlertDialogHeader>
                      <AlertDialogTitle>Clear Cart?</AlertDialogTitle>
                      <AlertDialogDescription>
                      This will remove all items from the current sale. This action cannot be undone.
                      </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={clearCart}>Clear</AlertDialogAction>
                  </AlertDialogFooter>
              </AlertDialogContent>
          </AlertDialog>
          </CardTitle>
          <CardDescription>{itemCount} items in cart</CardDescription>
        </CardHeader>
        <ScrollArea className="flex-grow">
          <CardContent className="pr-3">
            {items.length > 0 ? (
              <div className="space-y-4">
                {items.map(item => (
                  <div key={item.id} className="flex gap-4 items-center">
                    <Image
                      src={item.imageUrl}
                      alt={item.name}
                      width={64}
                      height={64}
                      className="rounded-md object-cover"
                      data-ai-hint={item.imageHint}
                    />
                    <div className="flex-grow">
                      <p className="font-semibold truncate">{item.name}</p>
                      <p className="text-sm text-muted-foreground">{settings.currency}{item.price.toFixed(2)}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <Input
                          type="number"
                          value={item.quantity}
                          onChange={(e) => updateQuantity(item.id, parseInt(e.target.value))}
                          className="h-8 w-16"
                          min="1"
                          max={item.stock}
                        />
                        <span className="text-xs text-muted-foreground">x {settings.currency}{item.price.toFixed(2)}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold">{settings.currency}{(item.price * item.quantity).toFixed(2)}</p>
                       <Button variant="ghost" size="icon" className="h-8 w-8 mt-2 text-muted-foreground hover:text-destructive" onClick={() => removeItem(item.id)} title={`Remove ${item.name}`}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground py-12">
                  <ShoppingCart className="h-12 w-12 mb-4"/>
                  <p className="font-semibold">Your cart is empty</p>
                  <p className="text-sm">Add products from the grid to get started.</p>
              </div>
            )}
          </CardContent>
        </ScrollArea>
        {items.length > 0 && (
        <CardFooter className="flex flex-col gap-2 mt-auto pt-6">
          <Separator />
          <div className="w-full flex justify-between text-lg font-semibold">
            <span>Total</span>
            <span>{settings.currency}{total.toFixed(2)}</span>
          </div>
          <div className="w-full grid grid-cols-2 gap-2">
            <Button
              variant="outline"
              onClick={() => handleOpenCheckout('quotation')}
            >
              <FileText className="mr-2 h-4 w-4"/>
              Quotation
            </Button>
            <Button
              className="font-bold"
              onClick={() => handleOpenCheckout('sale')}
            >
              <DollarSign className="mr-2 h-4 w-4"/>
              Payment
            </Button>
          </div>
        </CardFooter>
        )}
      </Card>
      
      <CheckoutDialog
        isOpen={isCheckoutOpen}
        onOpenChange={setIsCheckoutOpen}
        mode={checkoutMode}
        cartItems={items}
        total={total}
        onSaleComplete={handleSaleComplete}
        creditClients={creditClients}
      />
    </>
  );
}
