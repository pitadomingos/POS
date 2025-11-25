
"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import type { Sale } from "@/lib/types";
import { useState, useMemo, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { ShieldAlert, LogOut } from 'lucide-react';
import { useSettings } from "@/contexts/settings-context";
import { useAuth } from "@/contexts/auth-context";

interface EndOfDayDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  sales: Sale[];
}

// In a real app, this would be a more secure, dynamic value
const CLOSE_SHIFT_AUTHORIZATION_CODE = "SUPERVISOR123";

export function EndOfDayDialog({
  isOpen,
  onOpenChange,
  sales,
}: EndOfDayDialogProps) {
  const { settings } = useSettings();
  const { user, role } = useAuth();
  const { toast } = useToast();

  const [step, setStep] = useState<'auth' | 'summary' | 'confirmation'>('auth');
  const [authCode, setAuthCode] = useState("");
  const [startingCash, setStartingCash] = useState(0);
  const [countedCash, setCountedCash] = useState(0);

  const summary = useMemo(() => {
    const totalSales = sales.reduce((acc, sale) => acc + sale.total, 0);
    const cashSales = sales.filter(s => s.paymentMethod === 'cash').reduce((acc, s) => acc + s.total, 0);
    const cardSales = sales.filter(s => s.paymentMethod === 'credit').reduce((acc, s) => acc + s.total, 0);
    const onCreditSales = sales.filter(s => s.paymentMethod === 'on_credit').reduce((acc, s) => acc + s.total, 0);
    const expectedCash = startingCash + cashSales;
    const difference = countedCash - expectedCash;

    return { totalSales, cashSales, cardSales, onCreditSales, expectedCash, difference };
  }, [sales, startingCash, countedCash]);

  const resetState = () => {
    setAuthCode("");
    setStartingCash(0);
    setCountedCash(0);
    // Only go to auth step if cashier is closing their own shift
    setStep(role === 'cashier' ? 'auth' : 'summary');
  };

  useEffect(() => {
    if (isOpen) {
      resetState();
    }
  }, [isOpen, role]);

  const handleAuthConfirm = () => {
    if (authCode === CLOSE_SHIFT_AUTHORIZATION_CODE) {
      toast({ title: "Authorization Successful" });
      setStep('summary');
    } else {
      toast({
        variant: "destructive",
        title: "Authorization Failed",
        description: "The provided authorization code is incorrect.",
      });
    }
    setAuthCode("");
  };

  const handleSummaryConfirm = () => {
    if (countedCash === 0) {
       toast({
        variant: "destructive",
        title: "Cash not Counted",
        description: "Please enter the total cash counted in the drawer.",
      });
      return;
    }
    setStep('confirmation');
  };
  
  const handleShiftClose = () => {
    // In a real app, this data would be saved to a database.
    console.log({
        closedAt: new Date(),
        cashierId: user?.id,
        supervisorId: role === 'cashier' ? 'auth_user_placeholder' : user?.id,
        ...summary,
        startingCash,
        countedCash,
    });
    
    toast({
        title: "Shift Closed Successfully",
        description: `Cash difference: ${settings.currency}${summary.difference.toFixed(2)}`,
    });
    onOpenChange(false);
  }

  const AuthStep = () => (
    <>
      <DialogHeader>
        <DialogTitle className="flex items-center gap-2"><ShieldAlert/> Supervisor Authorization</DialogTitle>
        <DialogDescription>
          A Supervisor or Admin must authorize this action. Please enter the authorization code to proceed.
        </DialogDescription>
      </DialogHeader>
      <div className="py-4">
        <Label htmlFor="auth-code">Authorization Code</Label>
        <Input 
          id="auth-code"
          type="password"
          placeholder="Enter Code"
          value={authCode}
          onChange={(e) => setAuthCode(e.target.value)}
        />
      </div>
      <DialogFooter>
        <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
        <Button onClick={handleAuthConfirm}>Authorize</Button>
      </DialogFooter>
    </>
  );

  const SummaryStep = () => (
    <>
      <DialogHeader>
        <DialogTitle className="flex items-center gap-2"><LogOut /> End of Day Summary</DialogTitle>
        <DialogDescription>
          Review today's sales for {user?.name || 'the current shift'} and enter cash totals.
        </DialogDescription>
      </DialogHeader>
      <div className="py-4 space-y-4">
        <div className="p-4 bg-muted/50 rounded-lg space-y-2">
            <h3 className="font-semibold text-center mb-2">Sales Breakdown</h3>
            <div className="flex justify-between"><span className="text-muted-foreground">Total Sales:</span> <strong>{settings.currency}{summary.totalSales.toFixed(2)}</strong></div>
            <Separator/>
            <div className="flex justify-between"><span className="text-muted-foreground">Cash Sales:</span> <span>{settings.currency}{summary.cashSales.toFixed(2)}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Card Sales:</span> <span>{settings.currency}{summary.cardSales.toFixed(2)}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">On Credit Sales:</span> <span>{settings.currency}{summary.onCreditSales.toFixed(2)}</span></div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="starting-cash">Starting Cash (in Till)</Label>
            <Input id="starting-cash" type="number" value={startingCash || ''} onChange={(e) => setStartingCash(parseFloat(e.target.value) || 0)} />
          </div>
          <div>
            <Label htmlFor="counted-cash">Counted Cash (on Hand)</Label>
            <Input id="counted-cash" type="number" value={countedCash || ''} onChange={(e) => setCountedCash(parseFloat(e.target.value) || 0)} />
          </div>
        </div>
      </div>
      <DialogFooter>
        <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
        <Button onClick={handleSummaryConfirm}>Review & Confirm</Button>
      </DialogFooter>
    </>
  );

  const ConfirmationStep = () => (
     <>
      <DialogHeader>
        <DialogTitle className="flex items-center gap-2"><LogOut /> Confirm Shift Closure</DialogTitle>
        <DialogDescription>
          Please verify the final amounts before closing the shift. This action will be logged and cannot be undone.
        </DialogDescription>
      </DialogHeader>
      <div className="py-4 space-y-4">
         <div className="p-4 border-2 border-primary/50 rounded-lg space-y-2">
            <h3 className="font-semibold text-center mb-2 text-primary">Cash Reconciliation</h3>
            <div className="flex justify-between"><span className="text-muted-foreground">Starting Cash:</span> <strong>{settings.currency}{startingCash.toFixed(2)}</strong></div>
            <div className="flex justify-between"><span className="text-muted-foreground">+ Today's Cash Sales:</span> <strong>{settings.currency}{summary.cashSales.toFixed(2)}</strong></div>
            <Separator className="bg-primary/20"/>
            <div className="flex justify-between"><span className="text-muted-foreground">Expected Cash in Drawer:</span> <strong>{settings.currency}{summary.expectedCash.toFixed(2)}</strong></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Actual Cash Counted:</span> <strong>{settings.currency}{countedCash.toFixed(2)}</strong></div>
             <Separator className="bg-primary/20"/>
            <div className={`flex justify-between text-lg font-bold ${summary.difference === 0 ? '' : 'text-destructive'}`}>
                <span>Difference (Shortage/Surplus):</span> 
                <span>{settings.currency}{summary.difference.toFixed(2)}</span>
            </div>
         </div>
      </div>
      <DialogFooter>
        <Button variant="outline" onClick={() => setStep('summary')}>Back</Button>
        <Button onClick={handleShiftClose}>Confirm & Close Shift</Button>
      </DialogFooter>
    </>
  )

  return (
      <Dialog open={isOpen} onOpenChange={onOpenChange}>
        <DialogContent>
            {step === 'auth' && <AuthStep />}
            {step === 'summary' && <SummaryStep />}
            {step === 'confirmation' && <ConfirmationStep />}
        </DialogContent>
      </Dialog>
  );
}
