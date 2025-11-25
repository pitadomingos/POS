
"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/auth-context';
import { creditClients } from "@/lib/data"
import ClientTable from "./components/client-table"

export default function ClientsPage() {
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
                    Credit Client Management
                </h1>
                <p className="text-muted-foreground">
                    Add, edit, and manage your store's credit clients.
                </p>
            </header>
            <ClientTable initialClients={creditClients} />
        </div>
    )
}
