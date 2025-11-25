"use client";

import * as React from 'react';
import Cart from './cart';
import PosGrid from './pos-grid';
import { Button } from '@/components/ui/button';
import { Expand, Shrink } from 'lucide-react';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

export default function PosLayout() {
  const [isFullscreen, setIsFullscreen] = React.useState(false);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
    }
  };

  React.useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);

    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, []);

  return (
    <div className="h-[calc(100vh-theme(spacing.24))] flex flex-col">
       <div className="flex justify-between items-center mb-4">
        <div>
            <h1 className="text-3xl font-bold font-headline tracking-tight">
                Point of Sale
            </h1>
            <p className="text-muted-foreground">
                Select products to start a new transaction.
            </p>
        </div>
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

      <div className="grid md:grid-cols-3 lg:grid-cols-4 gap-6 flex-1 overflow-hidden">
        <div className="md:col-span-2 lg:col-span-3 h-full overflow-hidden">
          <PosGrid />
        </div>
        <div className="md:col-span-1 lg:col-span-1 h-full overflow-hidden">
          <Cart />
        </div>
      </div>
    </div>
  );
}
