
"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/auth-context';
import { SettingsForm } from './components/settings-form';
import { SystemConfigForm } from './components/system-config-form';
import { Separator } from '@/components/ui/separator';

export default function SettingsPage() {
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
          Store Settings
        </h1>
        <p className="text-muted-foreground">
          Configure your store details and application settings.
        </p>
      </header>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
            <SettingsForm />
        </div>
        <div className="lg:col-span-2">
            <SystemConfigForm />
        </div>
      </div>
    </div>
  );
}
