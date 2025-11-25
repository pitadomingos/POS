"use client";

import React from 'react';
import type { Sale } from '@/lib/types';
import { Separator } from '@/components/ui/separator';
import { ScanBarcode } from 'lucide-react';

interface ReceiptProps {
    sale: Sale;
}

export const Receipt = React.forwardRef<HTMLDivElement, ReceiptProps>(({ sale }, ref) => {
    const isSale = sale.type === 'sale';
    
    return (
        <div ref={ref} className="p-4 bg-white text-black font-mono text-xs">
            <header className="text-center space-y-2 mb-4">
                <div className="flex items-center justify-center gap-2">
                    <ScanBarcode className="w-6 h-6" />
                    <h1 className="text-xl font-bold">SwiftPOS</h1>
                </div>
                <p>123 Main Street, Anytown, USA</p>
                <p>www.swiftpos.example.com</p>
            </header>
            
            <Separator className="bg-black my-2"/>

            <div className="space-y-1">
                <p><strong>{isSale ? "Receipt" : "Quotation"} #:</strong> {sale.id}</p>
                <p><strong>Date:</strong> {new Date(sale.date).toLocaleString()}</p>
                <p><strong>Cashier:</strong> {sale.cashierId}</p>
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
                            <td className="text-right">${item.price.toFixed(2)}</td>
                            <td className="text-right">${(item.price * item.quantity).toFixed(2)}</td>
                        </tr>
                    ))}
                </tbody>
            </table>

            <Separator className="bg-black border-dashed my-2"/>
            
            <div className="space-y-1 mt-2 text-right">
                <p><strong>Subtotal:</strong> ${sale.total.toFixed(2)}</p>
                <p><strong>Tax (0%):</strong> $0.00</p>
                <p className="text-base font-bold"><strong>Total:</strong> ${sale.total.toFixed(2)}</p>
            </div>

            {isSale && (
                <>
                    <Separator className="bg-black border-dashed my-2"/>
                    <div className="space-y-1 mt-2 text-right">
                        <p><strong>Payment Method:</strong> <span className="capitalize">{sale.paymentMethod?.replace('_', ' ')}</span></p>
                        {sale.paymentMethod === 'cash' && (
                            <>
                                <p><strong>Cash Tendered:</strong> ${sale.cashTendered?.toFixed(2)}</p>
                                <p><strong>Change:</strong> ${sale.changeGiven?.toFixed(2)}</p>
                            </>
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
