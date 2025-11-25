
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
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import type { Sale } from "@/lib/types";
import { useSettings } from "@/contexts/settings-context";
import { format } from "date-fns";
import { useAuth } from "@/contexts/auth-context";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { ShieldAlert } from "lucide-react";

interface SalesHistoryDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  sales: Sale[];
}

// In a real app, this would be a more secure, dynamic value
const VOID_AUTHORIZATION_CODE = "VOID1234";

export function SalesHistoryDialog({
  isOpen,
  onOpenChange,
  sales,
}: SalesHistoryDialogProps) {
  const { settings } = useSettings();
  const { user } = useAuth();
  const { toast } = useToast();
  const [selectedSale, setSelectedSale] = useState<Sale | null>(null);
  const [isVoidAlertOpen, setIsVoidAlertOpen] = useState(false);
  const [authCode, setAuthCode] = useState("");

  const title = user?.role === 'admin' 
    ? 'Sales History (All Users)' 
    : `Sales History for ${user?.name || 'Current User'}`;
  
  const canVoid = user?.role === 'admin' || user?.role === 'supervisor';
  
  const openVoidDialog = (sale: Sale) => {
    setSelectedSale(sale);
    setIsVoidAlertOpen(true);
    setAuthCode("");
  }

  const handleVoidConfirm = () => {
    if (authCode === VOID_AUTHORIZATION_CODE) {
      console.log(`Sale ${selectedSale?.id} voided by ${user?.name}.`);
      toast({
        title: "Sale Voided",
        description: `Sale ID ${selectedSale?.id} has been successfully voided.`,
      });
    } else {
      toast({
        variant: "destructive",
        title: "Authorization Failed",
        description: "The provided authorization code is incorrect.",
      });
    }
    setIsVoidAlertOpen(false);
    setSelectedSale(null);
    setAuthCode("");
  }


  return (
    <>
      <Dialog open={isOpen} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-4xl h-[80vh] flex flex-col">
          <DialogHeader>
            <DialogTitle className="font-headline">{title}</DialogTitle>
            <DialogDescription>
              A list of all past transactions. {canVoid ? 'You can void sales with an authorization code.' : ''}
            </DialogDescription>
          </DialogHeader>
          <div className="flex-grow overflow-hidden">
              <ScrollArea className="h-full">
              <Table>
                  <TableHeader className="sticky top-0 bg-background z-10">
                  <TableRow>
                      <TableHead>Sale ID</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Items</TableHead>
                      <TableHead>Payment</TableHead>
                      <TableHead className="text-right">Total</TableHead>
                      {canVoid && <TableHead className="text-right">Actions</TableHead>}
                  </TableRow>
                  </TableHeader>
                  <TableBody>
                  {sales.map((sale) => (
                      <TableRow key={sale.id}>
                      <TableCell className="font-mono text-xs">{sale.id}</TableCell>
                      <TableCell>{format(new Date(sale.date), "Pp")}</TableCell>
                      <TableCell>{sale.items.reduce((acc, item) => acc + item.quantity, 0)}</TableCell>
                      <TableCell>
                          <Badge variant="secondary" className="capitalize">{sale.paymentMethod?.replace('_', ' ')}</Badge>
                      </TableCell>
                      <TableCell className="text-right font-semibold">
                          {settings.currency}{sale.total.toFixed(2)}
                      </TableCell>
                      {canVoid && (
                        <TableCell className="text-right">
                          <Button variant="destructive" size="sm" onClick={() => openVoidDialog(sale)}>Void</Button>
                        </TableCell>
                      )}
                      </TableRow>
                  ))}
                  </TableBody>
              </Table>
              </ScrollArea>
          </div>
        </DialogContent>
      </Dialog>

      <AlertDialog open={isVoidAlertOpen} onOpenChange={setIsVoidAlertOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2"><ShieldAlert/> Authorization Required</AlertDialogTitle>
            <AlertDialogDescription>
              To void sale <strong>{selectedSale?.id}</strong>, please enter the authorization code. This action will be logged.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="py-2">
            <Input 
              placeholder="Enter Authorization Code"
              value={authCode}
              onChange={(e) => setAuthCode(e.target.value)}
            />
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleVoidConfirm}>Authorize & Void</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
