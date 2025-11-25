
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
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { Coins } from 'lucide-react';
import { useAuth } from "@/contexts/auth-context";

interface StartShiftDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onConfirmFloat: (amount: number) => void;
}

function FloatForm({ onConfirm }: { onConfirm: (amount: number) => void}) {
  const [floatAmount, setFloatAmount] = useState(0);
  const { toast } = useToast();

  const handleConfirm = () => {
    if (floatAmount <= 0) {
      toast({
        variant: "destructive",
        title: "Invalid Amount",
        description: "Starting float must be a positive number.",
      });
      return;
    }
    onConfirm(floatAmount);
  };
  
  return (
    <>
      <div className="py-4">
          <Label htmlFor="float-amount">Starting Cash Float</Label>
          <Input 
          id="float-amount"
          type="number"
          placeholder="0.00"
          value={floatAmount || ''}
          onChange={(e) => setFloatAmount(parseFloat(e.target.value) || 0)}
          />
      </div>
      <DialogFooter>
          <Button onClick={handleConfirm}>Confirm Float and Start Shift</Button>
      </DialogFooter>
    </>
  )
}

export function StartShiftDialog({
  isOpen,
  onOpenChange,
  onConfirmFloat,
}: StartShiftDialogProps) {
  const { user } = useAuth();
  const { toast } = useToast();

  const handleConfirm = (floatAmount: number) => {
    onConfirmFloat(floatAmount);
    
    // In a real app, this would be saved to a database against the cashier's shift record.
    console.log({
        startedAt: new Date(),
        cashierId: user?.id,
        floatAmount: floatAmount,
    });
    
    toast({
        title: "Shift Started",
        description: `Float of ${floatAmount.toFixed(2)} confirmed for ${user?.name || 'cashier'}.`,
    });
    onOpenChange(false);
  }

  return (
      <Dialog open={isOpen} onOpenChange={onOpenChange}>
        <DialogContent>
            <DialogHeader>
                <DialogTitle className="flex items-center gap-2"><Coins /> Start Shift / Declare Float</DialogTitle>
                <DialogDescription>
                    Enter the starting cash amount (float) for the current cashier's shift.
                </DialogDescription>
            </DialogHeader>
            <FloatForm onConfirm={handleConfirm} />
        </DialogContent>
      </Dialog>
  );
}
