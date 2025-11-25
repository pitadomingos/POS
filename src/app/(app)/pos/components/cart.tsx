"use client";

import Image from "next/image";
import { useCart } from "@/hooks/use-cart";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Trash2, ShoppingCart } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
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

export default function Cart() {
  const { items, removeItem, updateQuantity, clearCart, total, itemCount } = useCart();
  const { toast } = useToast();

  const handleCheckout = () => {
    if (items.length === 0) {
      toast({
        variant: "destructive",
        title: "Cart is empty",
        description: "Add items to the cart before checking out.",
      });
      return;
    }
    // In a real app, this would process the payment and save the sale.
    toast({
      title: "Checkout Successful",
      description: `Sale of $${total.toFixed(2)} completed.`,
    });
    clearCart();
  };

  return (
    <Card className="flex flex-col h-full">
      <CardHeader>
        <CardTitle className="font-headline flex justify-between items-center">
          <span>Current Sale</span>
          <AlertDialog>
            <AlertDialogTrigger asChild>
                <Button variant="ghost" size="icon" disabled={items.length === 0}>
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
                <div key={item.id} className="flex gap-4">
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
                    <p className="text-sm text-muted-foreground">${item.price.toFixed(2)}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <Input
                        type="number"
                        value={item.quantity}
                        onChange={(e) => updateQuantity(item.id, parseInt(e.target.value))}
                        className="h-8 w-16"
                        min="1"
                        max={item.stock}
                      />
                       <span className="text-xs text-muted-foreground">/ {item.stock}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">${(item.price * item.quantity).toFixed(2)}</p>
                    <Button variant="ghost" size="icon" className="h-8 w-8 mt-2" onClick={() => removeItem(item.id)}>
                      <Trash2 className="h-4 w-4 text-muted-foreground" />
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
      <CardFooter className="flex flex-col gap-4 mt-auto pt-6">
        <Separator />
        <div className="w-full flex justify-between text-lg font-semibold">
          <span>Total</span>
          <span>${total.toFixed(2)}</span>
        </div>
        <Button className="w-full font-bold text-lg h-12" onClick={handleCheckout}>
          Checkout
        </Button>
      </CardFooter>
      )}
    </Card>
  );
}
