'use client';

import {
  SidebarProvider,
  SidebarInset,
  SidebarTrigger,
} from '@/components/ui/sidebar';
import { Nav } from '@/components/nav';
import { useEffect, useState } from 'react';

export function AppLayout({ children }: { children: React.ReactNode }) {
  // Start with a default state, will be updated on client mount
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    // This effect runs only on the client
    const storedState = !document.cookie.includes('sidebar_state=false');
    setSidebarOpen(storedState);
    setIsClient(true);
  }, []);

  const handleSidebarOpenChange = (open: boolean) => {
    setSidebarOpen(open);
  };

  return (
    // Pass a key that changes when isClient becomes true to force a re-render with the correct state
    <SidebarProvider key={isClient ? 'client' : 'server'} open={sidebarOpen} onOpenChange={handleSidebarOpenChange}>
      <Nav />
      <SidebarInset className="bg-background transition-all duration-300 ease-in-out">
        <header className="sticky top-0 z-10 flex h-14 items-center gap-4 border-b bg-background/80 px-4 backdrop-blur-sm sm:h-16 sm:px-6">
          <SidebarTrigger className="md:hidden" />
          {/* Header content can go here */}
        </header>
        <main className="flex-1 p-4 sm:p-6">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  );
}
