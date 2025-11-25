
"use client";

import { useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/auth-context';
import { expenses, sales, incomes } from "@/lib/data"
import ExpenseTracker from "./components/expense-tracker"
import IncomeTracker from './components/income-tracker';
import FinancialStatsCards from './components/financial-stats-cards';
import FinancialCharts from './components/financial-charts';
import FinancialAiInsights from './components/financial-ai-insights';
import { Separator } from '@/components/ui/separator';

export default function FinancialsPage() {
    const { role } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (role !== 'admin') {
            router.replace('/pos');
        }
    }, [role, router]);
    
    const { totalIncome, totalExpenses } = useMemo(() => {
        const revenue = sales.reduce((acc, sale) => acc + sale.total, 0);
        const otherIncome = incomes.reduce((acc, income) => acc + income.amount, 0);
        const exp = expenses.reduce((acc, expense) => acc + expense.amount, 0);
        return { totalIncome: revenue + otherIncome, totalExpenses: exp };
    }, []);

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
                    Track income, expenses, and profitability.
                </p>
            </header>
            <FinancialStatsCards totalIncome={totalIncome} totalExpenses={totalExpenses} />
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                    <FinancialCharts sales={sales} expenses={expenses} incomes={incomes} />
                </div>
                <div className="lg:col-span-1">
                     <FinancialAiInsights sales={sales} expenses={expenses} incomes={incomes} />
                </div>
            </div>

            <Separator />
            
            <ExpenseTracker initialExpenses={expenses} />

            <Separator />

            <IncomeTracker initialIncomes={incomes} />
        </div>
    )
}
