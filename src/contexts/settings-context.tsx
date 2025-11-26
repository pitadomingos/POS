
'use client';

import { createContext, useState, ReactNode, useContext, useEffect, useMemo } from 'react';
import type { Category } from '@/lib/types';

export interface StoreSettings {
  storeName: string;
  address: string;
  contact: string;
  currency: string;
  productCategories: Category[];
  incomeCategories: Category[];
  expenseCategories: Category[];
}

interface SettingsContextType {
  settings: StoreSettings;
  saveSettings: (newSettings: Partial<StoreSettings>) => void;
}

export const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

const defaultSettings: StoreSettings = {
    storeName: 'SwiftPOS',
    address: '123 Main Street, Anytown, USA',
    contact: 'www.swiftpos.example.com',
    currency: '$',
    productCategories: [
        { id: 'cat_1', name: 'Beverages' },
        { id: 'cat_2', name: 'Snacks' },
        { id: 'cat_3', name: 'Groceries' },
        { id: 'cat_4', name: 'Produce' },
        { id: 'cat_5', name: 'Household' },
    ],
    incomeCategories: [
        { id: 'inc_cat_1', name: 'Loan' },
        { id: 'inc_cat_2', name: 'Director Contribution' },
        { id: 'inc_cat_3', name: 'Other' },
    ],
    expenseCategories: [
        { id: 'exp_cat_1', name: 'Product Purchase' },
        { id: 'exp_cat_2', name: 'Operational Cost' },
        { id: 'exp_cat_3', name: 'Other' },
    ],
};

export const SettingsProvider = ({ children }: { children: ReactNode }) => {
  const [settings, setSettings] = useState<StoreSettings>(defaultSettings);

  useEffect(() => {
    try {
        const storedSettings = localStorage.getItem('storeSettings');
        if (storedSettings) {
            const parsed = JSON.parse(storedSettings);
            // Merge stored settings with defaults to avoid missing fields on update
            setSettings({ ...defaultSettings, ...parsed });
        }
    } catch (error) {
        console.error("Failed to parse settings from localStorage", error);
        setSettings(defaultSettings);
    }
  }, []);

  const saveSettings = (newSettings: Partial<StoreSettings>) => {
    const updatedSettings = { ...settings, ...newSettings };
    setSettings(updatedSettings);
    localStorage.setItem('storeSettings', JSON.stringify(updatedSettings));
  };

  const value = useMemo(() => ({
    settings,
    saveSettings,
  }), [settings]);

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
};

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (context === undefined) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
};
