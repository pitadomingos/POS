
"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import type { Sale } from "@/lib/types";
import { useSettings } from "@/contexts/settings-context";
import { format } from "date-fns";
import { useAuth } from "@/contexts/auth-context";

interface SalesHistoryDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  sales: Sale[];
}

export function SalesHistoryDialog({
  isOpen,
  onOpenChange,
  sales,
}: SalesHistoryDialogProps) {
  const { settings } = useSettings();
  const { user } = useAuth();

  const title = user?.role === 'admin' 
    ? 'Sales History (All Users)' 
    : `Sales History for ${user?.name || 'Current User'}`;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="font-headline">{title}</DialogTitle>
          <DialogDescription>
            A list of all past transactions.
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
                    </TableRow>
                ))}
                </TableBody>
            </Table>
            </ScrollArea>
        </div>
      </DialogContent>
    </Dialog>
  );
}
