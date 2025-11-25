"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/auth-context';
import { users } from "@/lib/data"
import UserTable from "./components/user-table"
import SystemCodesCard from './components/system-codes-card';

export default function UsersPage() {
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
                    User Management
                </h1>
                <p className="text-muted-foreground">
                    Manage users and their roles in the system.
                </p>
            </header>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                    <UserTable initialUsers={users} />
                </div>
                <div className="lg:col-span-1">
                    <SystemCodesCard />
                </div>
            </div>
        </div>
    )
}
