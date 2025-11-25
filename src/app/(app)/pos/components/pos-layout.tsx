"use client";

import * as React from 'react';
import Cart from './cart';
import PosGrid from './pos-grid';
import { Button } from '@/components/ui/button';
import { Expand, Shrink, FileClock } from 'lucide-react';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { useAuth } from '@/contexts/auth-context';
import { useRouter } from 'next/navigation';
import type { CreditClient } from '@/lib/types';

interface PosLayoutProps {
  creditClients: CreditClient[];
}

export default function PosLayout({ creditClients }: PosLayoutProps) {
  const [isFullscreen, setIsFullscreen] = React.useState(false);
  const { role, logout } = useAuth();
  const router = useRouter();

  const isCashier = role === 'cashier';

  const toggleFullscreen = React.useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(err => {
        // This catch is a fallback, but the primary request is now user-initiated.
        console.error(`Error attempting to enable full-screen mode: ${err.message} (${err.name})`);
      });
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
    }
  }, []);

  React.useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (isCashier && e.key === 'Escape' && !document.fullscreenElement) {
        // If cashier and escape is pressed WHILE NOT in fullscreen, then logout.
        // The default browser behavior will handle exiting fullscreen first.
        logout();
        router.push('/');
      }
    };
    
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('keydown', handleKeyDown);

    // Set initial fullscreen state
    setIsFullscreen(!!document.fullscreenElement);

    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isCashier, logout, router]);
  
  const getLayoutHeight = () => {
      if (isCashier) {
        return 'h-[calc(100vh-theme(spacing.12))]';
      }
      return 'h-[calc(100vh-theme(spacing.40))]';
  }

  return (
    <div className={`flex flex-col ${getLayoutHeight()}`}>
       <div className={`flex justify-between items-center mb-4 ${isCashier ? 'hidden' : ''}`}>
        <div>
            <h1 className="text-3xl font-bold font-headline tracking-tight">
                Point of Sale
            </h1>
            <p className="text-muted-foreground">
                Select products to start a new transaction.
            </p>
        </div>
        <div className="flex items-center gap-2">
            <Button variant="outline">
                <FileClock className="mr-2"/>
                View User Sales
            </Button>
            <TooltipProvider>
            <Tooltip>
                <TooltipTrigger asChild>
                <Button variant="ghost" size="icon" onClick={toggleFullscreen}>
                    {isFullscreen ? <Shrink /> : <Expand />}
                </Button>
                </TooltipTrigger>
                <TooltipContent>
                <p>{isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}</p>
                </TooltipContent>
            </Tooltip>
            </TooltipProvider>
        </div>
      </div>

      <div className="grid md:grid-cols-3 lg:grid-cols-4 gap-6 flex-1 overflow-hidden">
        <div className="md:col-span-2 lg:col-span-3 h-full overflow-hidden">
          <PosGrid />
        </div>
        <div className="md:col-span-1 lg:col-span-1 h-full overflow-hidden">
          <Cart creditClients={creditClients}/>
        </div>
      </div>
    </div>
  );
}
