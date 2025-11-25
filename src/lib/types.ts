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
}

export interface SaleItem extends Product {
  quantity: number;
}

export interface Sale {
  id: string;
  date: Date;
  items: {
    productId: string;
    quantity: number;
    price: number;
  }[];
  total: number;
  cashierId: string;
}
