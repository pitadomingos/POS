
'use client';

import { useState, useEffect } from 'react';
import { useSettings } from '@/contexts/settings-context';
import { ScanBarcode } from 'lucide-react';

export default function CustomerDisplayPage() {
  const { settings } = useSettings();
  const [total, setTotal] = useState(0);

  useEffect(() => {
    // Set initial value from localStorage
    try {
        const storedTotal = localStorage.getItem('cartTotal');
        if (storedTotal) {
            setTotal(JSON.parse(storedTotal));
        }
    } catch (e) {
        console.error("Could not read from localStorage", e);
    }

    // Listen for changes from other tabs
    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === 'cartTotal' && event.newValue) {
        try {
            setTotal(JSON.parse(event.newValue));
        } catch (e) {
            console.error("Could not parse new value from localStorage", e);
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  return (
    <div className="flex h-screen flex-col items-center justify-center bg-blue-950 text-white p-12">
        <div className="text-center w-full max-w-4xl">
            <div className="flex items-center justify-center gap-4 mb-8">
                 <ScanBarcode className="h-12 w-12"/>
                 <h1 className="text-6xl font-bold tracking-tight">{settings.storeName}</h1>
            </div>
            <div className="bg-gray-900 rounded-2xl p-8 shadow-2xl border-4 border-blue-500">
                <h2 className="text-4xl font-semibold uppercase tracking-widest text-gray-400 mb-4">Total</h2>
                <div className="text-9xl font-bold font-mono tracking-tighter text-cyan-300">
                    {settings.currency}{total.toFixed(2)}
                </div>
            </div>
             <p className="text-2xl text-gray-300 mt-10">
                Welcome! Your items are being scanned.
            </p>
        </div>
    </div>
  );
}
