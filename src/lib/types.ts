

export interface Category {
  id: string;
  name: string;
}

export interface Product {
  id: string;
  name: string;
  category: string; // Category ID
  price: number;
  stock: number;
  barcode: string;
  imageUrl: string;
  imageHint: string;
  minStock?: number;
  maxStock?: number;
  reorderDisabled?: boolean;
  lastSaleDate?: Date | null;
}

export interface SaleItem extends Product {
  quantity: number;
}

export interface Sale {
  id:string;
  date: Date;
  items: SaleItem[];
  total: number;
  cashierId: string;
  paymentMethod?: 'cash' | 'credit' | 'on_credit';
  cashTendered?: number;
  changeGiven?: number;
  type?: 'sale' | 'quotation';
  creditCardSlipNumber?: string;
  creditClientId?: string;
}

export type UserRole = 'admin' | 'supervisor' | 'storeman' | 'cashier';

export interface User {
    id: string;
    name: string;
    email: string;
    role: UserRole;
}

export interface CreditClient {
  id: string;
  name: string;
  contact: string;
}

export interface Expense {
  id: string;
  date: Date;
  category: 'purchase' | 'operational' | 'other';
  description: string;
  amount: number;
}

export interface Income {
  id: string;
  date: Date;
  category: 'loan' | 'contribution' | 'other';
  description: string;
  amount: number;
}
