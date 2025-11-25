'use client';

import { createContext, useState, ReactNode, useContext, useEffect } from 'react';

export interface StoreSettings {
  storeName: string;
  address: string;
  contact: string;
  currency: string;
}

interface SettingsContextType {
  settings: StoreSettings;
  saveSettings: (newSettings: StoreSettings) => void;
}

export const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

const defaultSettings: StoreSettings = {
    storeName: 'SwiftPOS',
    address: '123 Main Street, Anytown, USA',
    contact: 'www.swiftpos.example.com',
    currency: '$'
};

export const SettingsProvider = ({ children }: { children: ReactNode }) => {
  const [settings, setSettings] = useState<StoreSettings>(defaultSettings);

  useEffect(() => {
    try {
        const storedSettings = localStorage.getItem('storeSettings');
        if (storedSettings) {
            setSettings(JSON.parse(storedSettings));
        }
    } catch (error) {
        console.error("Failed to parse settings from localStorage", error);
        // If parsing fails, we can fall back to default settings
        setSettings(defaultSettings);
    }
  }, []);

  const saveSettings = (newSettings: StoreSettings) => {
    setSettings(newSettings);
    localStorage.setItem('storeSettings', JSON.stringify(newSettings));
  };

  const value = {
    settings,
    saveSettings,
  };

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
};

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (context === undefined) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
};
