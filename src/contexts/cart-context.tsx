
"use client";

import { createContext, useState, ReactNode, useMemo, useEffect, useCallback } from 'react';
import type { SaleItem, Product } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';

interface CartContextType {
  items: SaleItem[];
  addItem: (product: Product, quantity?: number) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, newQuantity: number) => void;
  clearCart: () => void;
  total: number;
  itemCount: number;
}

export const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const [items, setItems] = useState<SaleItem[]>([]);
  const { toast } = useToast();

  const addItem = useCallback((product: Product, quantity: number = 1) => {
    setItems(prevItems => {
      const existingItem = prevItems.find(item => item.id === product.id);
      if (existingItem) {
        const newQuantity = existingItem.quantity + quantity;
        if (newQuantity > product.stock) {
          toast({
            variant: "destructive",
            title: "Stock limit reached",
            description: `Cannot add more ${product.name}. Only ${product.stock} available.`,
          });
          return prevItems;
        }
        return prevItems.map(item =>
          item.id === product.id ? { ...item, quantity: newQuantity } : item
        );
      }
      if (quantity > product.stock) {
        toast({
          variant: "destructive",
          title: "Stock limit reached",
          description: `Cannot add ${product.name}. Only ${product.stock} available.`,
        });
        return prevItems;
      }
      return [...prevItems, { ...product, quantity }];
    });
  }, [toast]);

  const removeItem = useCallback((productId: string) => {
    setItems(prevItems => prevItems.filter(item => item.id !== productId));
  }, []);

  const updateQuantity = useCallback((productId: string, newQuantity: number) => {
    setItems(prevItems =>
      prevItems.map(item => {
        if (item.id === productId) {
          if (newQuantity <= 0) {
            return null; // Will be filtered out
          }
          if (newQuantity > item.stock) {
            toast({
              variant: "destructive",
              title: "Stock limit reached",
              description: `Cannot set quantity for ${item.name}. Only ${item.stock} available.`,
            });
            return item; // Keep original quantity
          }
          return { ...item, quantity: newQuantity };
        }
        return item;
      }).filter(Boolean) as SaleItem[]
    );
  }, [toast]);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const total = useMemo(() => 
    items.reduce((acc, item) => acc + item.price * item.quantity, 0),
    [items]
  );
  
  const itemCount = useMemo(() =>
    items.reduce((acc, item) => acc + item.quantity, 0),
    [items]
  );

  useEffect(() => {
    // Sync total to localStorage for the customer display
    try {
      localStorage.setItem('cartTotal', JSON.stringify(total));
    } catch (e) {
      console.error("Could not write to localStorage", e);
    }
  }, [total]);


  const value = useMemo(() => ({
    items,
    addItem,
    removeItem,
    updateQuantity,
    clearCart,
    total,
    itemCount,
  }), [items, addItem, removeItem, updateQuantity, clearCart, total, itemCount]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};
