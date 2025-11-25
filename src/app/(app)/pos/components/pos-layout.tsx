
"use client";

import * as React from 'react';
import Cart from './cart';
import PosGrid from './pos-grid';
import { Button } from '@/components/ui/button';
import { Expand, Shrink, FileClock, MonitorPlay, LogOut, PlayCircle, Coins } from 'lucide-react';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { useAuth } from '@/contexts/auth-context';
import { useRouter } from 'next/navigation';
import type { CreditClient, Sale } from '@/lib/types';
import { EndOfDayDialog } from './end-of-day-dialog';
import { StartShiftDialog } from './start-shift-dialog';
import { sales } from '@/lib/data';
import { isToday } from 'date-fns';

interface PosLayoutProps {
  creditClients: CreditClient[];
}

export default function PosLayout({ creditClients }: PosLayoutProps) {
  const [isFullscreen, setIsFullscreen] = React.useState(false);
  const { role, user, logout } = useAuth();
  const router = useRouter();
  const [isEndOfDayOpen, setIsEndOfDayOpen] = React.useState(false);
  const [isStartShiftOpen, setIsStartShiftOpen] = React.useState(false);
  const [startingCash, setStartingCash] = React.useState(0);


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

  const openCustomerDisplay = () => {
    window.open('/customer-display', 'customer-display', 'width=800,height=600');
  }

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

  const todaySales: Sale[] = React.useMemo(() => {
    const allTodaySales = sales.filter(sale => isToday(new Date(sale.date)));
    if (role === 'cashier') {
      return allTodaySales.filter(sale => sale.cashierId === user?.id);
    }
    // For admin/supervisor, we might show all, but for now let's be consistent
    // Or we might select a cashier. For now, this is simple.
    return allTodaySales;
  }, [role, user]);

  return (
    <>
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
              <TooltipProvider>
              <Tooltip>
                  <TooltipTrigger asChild>
                      <Button variant="outline" onClick={openCustomerDisplay}>
                          <MonitorPlay className="mr-2 h-4 w-4"/>
                          Customer Display
                      </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                      <p>Open customer-facing display</p>
                  </TooltipContent>
              </Tooltip>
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

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 flex-1 overflow-hidden">
          <div className="lg:col-span-3 h-full overflow-hidden">
            <PosGrid 
              onOpenEndOfDay={() => setIsEndOfDayOpen(true)}
              onOpenStartShift={() => setIsStartShiftOpen(true)}
             />
          </div>
          <div className="lg:col-span-2 h-full overflow-hidden">
            <Cart creditClients={creditClients}/>
          </div>
        </div>
      </div>
      <EndOfDayDialog 
        isOpen={isEndOfDayOpen}
        onOpenChange={setIsEndOfDayOpen}
        sales={todaySales}
        startingCash={startingCash}
      />
      <StartShiftDialog
        isOpen={isStartShiftOpen}
        onOpenChange={setIsStartShiftOpen}
        onConfirmFloat={setStartingCash}
      />
    </>
  );
}
