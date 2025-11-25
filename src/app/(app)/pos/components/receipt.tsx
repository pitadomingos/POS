
"use client";

import React, { useMemo } from 'react';
import type { Sale, CreditClient, User } from '@/lib/types';
import { Separator } from '@/components/ui/separator';
import { ScanBarcode } from 'lucide-react';
import { useSettings } from '@/contexts/settings-context';
import { users } from '@/lib/data';

interface ReceiptProps {
    sale: Sale;
    creditClients: CreditClient[];
}

export const Receipt = React.forwardRef<HTMLDivElement, ReceiptProps>(({ sale, creditClients }, ref) => {
    const { settings } = useSettings();
    const isSale = sale.type === 'sale';
    
    const clientName = useMemo(() => {
      if (sale.creditClientId) {
        return creditClients.find(c => c.id === sale.creditClientId)?.name;
      }
      return null;
    }, [sale.creditClientId, creditClients]);

    const cashier = useMemo(() => {
        return users.find(u => u.id === sale.cashierId);
    }, [sale.cashierId]);

    return (
        <div ref={ref} className="p-4 bg-white text-black font-mono text-xs">
            <header className="text-center space-y-2 mb-4">
                <div className="flex items-center justify-center gap-2">
                    <ScanBarcode className="w-6 h-6" />
                    <h1 className="text-xl font-bold">{settings.storeName}</h1>
                </div>
                <p>{settings.address}</p>
                <p>{settings.contact}</p>
            </header>
            
            <Separator className="bg-black my-2"/>

            <div className="space-y-1">
                <p><strong>{isSale ? "Receipt" : "Quotation"} #:</strong> {sale.id}</p>
                <p><strong>Date:</strong> {new Date(sale.date).toLocaleString()}</p>
                <p><strong>Cashier:</strong> {cashier?.name || sale.cashierId}</p>
                {clientName && <p><strong>Client:</strong> {clientName}</p>}
            </div>

            <Separator className="bg-black my-2"/>

            <table className="w-full">
                <thead>
                    <tr>
                        <th className="text-left">Item</th>
                        <th className="text-center">Qty</th>
                        <th className="text-right">Price</th>
                        <th className="text-right">Total</th>
                    </tr>
                </thead>
                <tbody>
                    {sale.items.map(item => (
                        <tr key={item.id}>
                            <td className="text-left w-1/2">{item.name}</td>
                            <td className="text-center">{item.quantity}</td>
                            <td className="text-right">{settings.currency}{item.price.toFixed(2)}</td>
                            <td className="text-right">{settings.currency}{(item.price * item.quantity).toFixed(2)}</td>
                        </tr>
                    ))}
                </tbody>
            </table>

            <Separator className="bg-black border-dashed my-2"/>
            
            <div className="space-y-1 mt-2 text-right">
                <p><strong>Subtotal:</strong> {settings.currency}{sale.total.toFixed(2)}</p>
                <p><strong>Tax (0%):</strong> {settings.currency}0.00</p>
                <p className="text-base font-bold"><strong>Total:</strong> {settings.currency}{sale.total.toFixed(2)}</p>
            </div>

            {isSale && (
                <>
                    <Separator className="bg-black border-dashed my-2"/>
                    <div className="space-y-1 mt-2 text-right">
                        <p><strong>Payment Method:</strong> <span className="capitalize">{sale.paymentMethod?.replace('_', ' ')}</span></p>
                        {sale.paymentMethod === 'cash' && sale.cashTendered && sale.changeGiven !== undefined && (
                            <>
                                <p><strong>Cash Tendered:</strong> {settings.currency}{sale.cashTendered.toFixed(2)}</p>
                                <p><strong>Change:</strong> {settings.currency}{sale.changeGiven.toFixed(2)}</p>
                            </>
                        )}
                         {sale.paymentMethod === 'credit' && sale.creditCardSlipNumber && (
                            <p><strong>Slip No:</strong> {sale.creditCardSlipNumber}</p>
                        )}
                    </div>
                </>
            )}
            
            <footer className="text-center mt-4">
                <p>{isSale ? "Thank you for your purchase!" : "This quotation is valid for 30 days."}</p>
            </footer>
        </div>
    );
});

Receipt.displayName = 'Receipt';
