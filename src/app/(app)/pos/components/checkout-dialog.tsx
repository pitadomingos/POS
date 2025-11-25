"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import type { SaleItem, Sale } from "@/lib/types";
import { useState, useMemo, useEffect, useRef } from "react";
import { Receipt } from "./receipt";
import { useToast } from "@/hooks/use-toast";
import { CreditCard, Landmark, HandCoins } from 'lucide-react';
import { useSettings } from "@/contexts/settings-context";


interface CheckoutDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  mode: 'sale' | 'quotation';
  cartItems: SaleItem[];
  total: number;
  onSaleComplete: (saleDetails: Partial<Sale>) => void;
}

export function CheckoutDialog({
  isOpen,
  onOpenChange,
  mode,
  cartItems,
  total,
  onSaleComplete,
}: CheckoutDialogProps) {
  const { settings } = useSettings();
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'credit' | 'on_credit'>('cash');
  const [cashTendered, setCashTendered] = useState(0);
  const [step, setStep] = useState<'payment' | 'receipt'>('payment');
  const [finalSale, setFinalSale] = useState<Partial<Sale> | null>(null);
  const [isPrinting, setIsPrinting] = useState(false);
  const receiptRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (isOpen) {
      setStep(mode === 'quotation' ? 'receipt' : 'payment');
      setPaymentMethod('cash');
      setCashTendered(0);
      setIsPrinting(false);
      const saleDetails: Partial<Sale> = {
          id: `txn_${Date.now()}`,
          date: new Date(),
          items: cartItems,
          total: total,
          cashierId: 'C-12345', // Replace with actual cashier ID
          type: mode,
      };
      setFinalSale(saleDetails);
    }
  }, [isOpen, mode, cartItems, total]);

  useEffect(() => {
    if (isPrinting && receiptRef.current) {
        // Use a timeout to ensure the DOM is updated before printing
        const timer = setTimeout(() => {
            window.print();
            setIsPrinting(false);
        }, 100);
        return () => clearTimeout(timer);
    }
  }, [isPrinting]);

  const change = useMemo(() => {
    if (paymentMethod === 'cash' && cashTendered > 0) {
      return cashTendered - total;
    }
    return 0;
  }, [cashTendered, total, paymentMethod]);

  const handlePrint = () => {
    setIsPrinting(true);
  };

  const handleFinalize = () => {
    if (mode === 'sale') {
        if(paymentMethod === 'cash' && change < 0) {
            toast({
                variant: 'destructive',
                title: 'Insufficient Cash',
                description: 'Cash tendered is less than the total amount.',
            });
            return;
        }
      const saleDetails: Partial<Sale> = {
        ...finalSale,
        paymentMethod: paymentMethod,
        cashTendered: paymentMethod === 'cash' ? cashTendered : undefined,
        changeGiven: paymentMethod === 'cash' ? change : undefined,
      };
      setFinalSale(saleDetails);
    }
    setStep('receipt');
  };

  const handleCloseAndComplete = () => {
    if(finalSale) {
        onSaleComplete(finalSale);
        toast({
          title: mode === 'sale' ? 'Sale Completed' : 'Quotation Created',
          description: `Transaction ID: ${finalSale.id}`,
        });
    }
    onOpenChange(false);
  }

  const isFinalizeDisabled = mode === 'sale' && paymentMethod === 'cash' && (cashTendered < total || cashTendered === 0);

  return (
    <>
      <style>
        {`
          @media print {
            body > * {
              display: none;
            }
            #print-area, #print-area * {
              display: block;
              visibility: visible;
            }
            #print-area {
              position: absolute;
              left: 0;
              top: 0;
              width: 100%;
            }
          }
        `}
      </style>
      <div id="print-area" className={isPrinting ? "block" : "hidden"}>
         {finalSale && <Receipt ref={receiptRef} sale={finalSale as Sale} />}
      </div>
      <Dialog open={isOpen} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-headline">
              {mode === 'sale' ? 'Complete Sale' : 'Create Quotation'}
            </DialogTitle>
            <DialogDescription>
              {step === 'payment'
                ? 'Select a payment method to finalize the transaction.'
                : 'The transaction is complete. You can now print a receipt.'}
            </DialogDescription>
          </DialogHeader>

          {step === 'payment' && mode === 'sale' && (
            <div className="space-y-4 py-4">
              <RadioGroup
                defaultValue="cash"
                onValueChange={(value: 'cash' | 'credit' | 'on_credit') => setPaymentMethod(value)}
              >
                <div className="grid grid-cols-3 gap-4">
                  <Label htmlFor="payment-cash" className={`border rounded-md p-4 flex flex-col items-center justify-center gap-2 cursor-pointer hover:bg-accent hover:text-accent-foreground ${paymentMethod === 'cash' ? 'bg-accent text-accent-foreground ring-2 ring-ring' : ''}`}>
                      <RadioGroupItem value="cash" id="payment-cash" className="sr-only" />
                      <HandCoins className="w-8 h-8"/>
                      <span>Cash</span>
                  </Label>
                   <Label htmlFor="payment-credit" className={`border rounded-md p-4 flex flex-col items-center justify-center gap-2 cursor-pointer hover:bg-accent hover:text-accent-foreground ${paymentMethod === 'credit' ? 'bg-accent text-accent-foreground ring-2 ring-ring' : ''}`}>
                      <RadioGroupItem value="credit" id="payment-credit" className="sr-only" />
                      <CreditCard className="w-8 h-8"/>
                      <span>Credit</span>
                  </Label>
                   <Label htmlFor="payment-on_credit" className={`border rounded-md p-4 flex flex-col items-center justify-center gap-2 cursor-pointer hover:bg-accent hover:text-accent-foreground ${paymentMethod === 'on_credit' ? 'bg-accent text-accent-foreground ring-2 ring-ring' : ''}`}>
                      <RadioGroupItem value="on_credit" id="payment-on_credit" className="sr-only" />
                      <Landmark className="w-8 h-8"/>
                      <span>On Credit</span>
                  </Label>
                </div>
              </RadioGroup>

              {paymentMethod === 'cash' && (
                <div className="space-y-2">
                  <Label htmlFor="cash-tendered">Cash Tendered</Label>
                  <Input
                    id="cash-tendered"
                    type="number"
                    placeholder="0.00"
                    value={cashTendered || ''}
                    onChange={(e) => setCashTendered(parseFloat(e.target.value) || 0)}
                  />
                </div>
              )}
              <Separator />
              <div className="flex justify-between font-bold text-lg">
                <span>Total</span>
                <span>{settings.currency}{total.toFixed(2)}</span>
              </div>
              {paymentMethod === 'cash' && cashTendered > 0 && (
                 <div className={`flex justify-between font-medium text-base ${change < 0 ? 'text-destructive' : 'text-primary'}`}>
                  <span>Change Due</span>
                  <span>{settings.currency}{change.toFixed(2)}</span>
                </div>
              )}
            </div>
          )}

          {step === 'receipt' && finalSale && (
            <div className="py-4 hidden_for_print">
              <Receipt sale={finalSale as Sale}/>
            </div>
          )}

          <DialogFooter>
            {step === 'payment' ? (
              <Button className="w-full" onClick={handleFinalize} disabled={isFinalizeDisabled}>
                {mode === 'sale' ? 'Finalize Payment' : 'Create Quotation'}
              </Button>
            ) : (
              <div className="w-full grid grid-cols-2 gap-2">
                  <Button variant="outline" onClick={handleCloseAndComplete}>Close</Button>
                  <Button onClick={handlePrint}>Print {mode === 'sale' ? 'Receipt' : 'Quotation'}</Button>
              </div>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
