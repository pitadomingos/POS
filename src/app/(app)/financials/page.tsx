
"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/auth-context';
import { expenses } from "@/lib/data"
import ExpenseTracker from "./components/expense-tracker"

export default function FinancialsPage() {
    const { role } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (role !== 'admin') {
            router.replace('/pos');
        }
    }, [role, router]);

    if (role !== 'admin') {
        return null; // or a loading spinner
    }

    return (
        <div className="flex flex-col gap-6">
            <header>
                <h1 className="text-3xl font-bold font-headline tracking-tight">
                    Financials
                </h1>
                <p className="text-muted-foreground">
                    Track operational costs and product purchases.
                </p>
            </header>
            <ExpenseTracker initialExpenses={expenses} />
        </div>
    )
}
