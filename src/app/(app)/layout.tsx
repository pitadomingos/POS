'use client';

import { AppLayout } from '@/components/app-layout';
import { useAuth } from '@/contexts/auth-context';
import { usePathname } from 'next/navigation';

export default function AuthenticatedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { role } = useAuth();
  const pathname = usePathname();

  // For the cashier, the POS page should not have the main app layout (sidebar, etc.)
  if (role === 'cashier' && pathname === '/pos') {
    return <main className="p-4 sm:p-6">{children}</main>;
  }

  return <AppLayout>{children}</AppLayout>;
}
