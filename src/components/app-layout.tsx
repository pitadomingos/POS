'use client';

import {
  SidebarProvider,
  SidebarInset,
  SidebarTrigger,
} from '@/components/ui/sidebar';
import { Nav } from '@/components/nav';

export function AppLayout({ children }: { children: React.ReactNode }) {
  // Get sidebar state from cookie
  const open =
    typeof document !== 'undefined'
      ? document.cookie.includes('sidebar_state=true')
      : true;

  return (
    <SidebarProvider defaultOpen={open}>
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
