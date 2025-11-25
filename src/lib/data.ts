import type { Product, Category, Sale, User, UserRole, CreditClient, Expense, Income } from '@/lib/types';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { subDays, subHours, subMinutes } from 'date-fns';

export const categories: Category[] = [
  { id: 'cat_1', name: 'Beverages' },
  { id: 'cat_2', name: 'Snacks' },
  { id: 'cat_3', name: 'Groceries' },
  { id: 'cat_4', name: 'Produce' },
  { id: 'cat_5', name: 'Household' },
];

const getImage = (id: string) => {
    const img = PlaceHolderImages.find(p => p.id === id);
    return { 
        imageUrl: img?.imageUrl || 'https://picsum.photos/seed/fallback/400/400',
        imageHint: img?.imageHint || 'product'
    };
}

export let products: Product[] = [
  { id: 'prod_1', name: 'Quantum-Cola', category: 'cat_1', price: 1.5, stock: 120, barcode: '11111111', ...getImage('prod_1'), minStock: 20, maxStock: 150},
  { id: 'prod_2', name: 'Nebula-Nuts Chips', category: 'cat_2', price: 2.25, stock: 80, barcode: '22222222', ...getImage('prod_2'), minStock: 30, maxStock: 100 },
  { id: 'prod_3', name: 'Galaxy Chocolate Bar', category: 'cat_2', price: 1.75, stock: 200, barcode: '33333333', ...getImage('prod_3'), minStock: 50, maxStock: 250 },
  { id: 'prod_4', name: 'Hydro-Flask Water', category: 'cat_1', price: 1.0, stock: 300, barcode: '44444444', ...getImage('prod_4'), minStock: 100, maxStock: 400 },
  { id: 'prod_5', name: 'Artisan Sourdough', category: 'cat_3', price: 4.5, stock: 15, barcode: '55555555', ...getImage('prod_5'), minStock: 10, maxStock: 30 },
  { id: 'prod_6', name: 'Organic Whole Milk', category: 'cat_3', price: 3.0, stock: 40, barcode: '66666666', ...getImage('prod_6'), minStock: 20, maxStock: 50 },
  { id: 'prod_7', name: 'Cosmic Crunch Cereal', category: 'cat_3', price: 5.0, stock: 60, barcode: '77777777', ...getImage('prod_7'), minStock: 25, maxStock: 80 },
  { id: 'prod_8', name: 'Dark Matter Coffee', category: 'cat_1', price: 8.5, stock: 3, barcode: '88888888', ...getImage('prod_8'), minStock: 5, maxStock: 20 },
  { id: 'prod_9', name: 'Fresh Apples (Bag)', category: 'cat_4', price: 3.5, stock: 50, barcode: '99999999', ...getImage('prod_9'), minStock: 20, maxStock: 60 },
  { id: 'prod_10', name: 'Bananas (Bunch)', category: 'cat_4', price: 2.0, stock: 70, barcode: '10101010', ...getImage('prod_10'), minStock: 30, maxStock: 80 },
  { id: 'prod_11', name: 'Ultra-Soft Tissues', category: 'cat_5', price: 2.5, stock: 90, barcode: '12121212', ...getImage('prod_11'), minStock: 40, maxStock: 120 },
  { id: 'prod_12', name: 'Herbal Essence Shampoo', category: 'cat_5', price: 6.0, stock: 45, barcode: '13131313', ...getImage('prod_12'), minStock: 20, maxStock: 60 },
];

export const users: User[] = [
    { id: 'user_1', name: 'Admin User', email: 'admin@swiftpos.com', role: 'admin' },
    { id: 'user_6', name: 'Supervisor Sarah', email: 'supervisor@swiftpos.com', role: 'supervisor' },
    { id: 'user_2', name: 'Storeman Sam', email: 'storeman@swiftpos.com', role: 'storeman' },
    { id: 'user_3', name: 'Cashier Chris', email: 'cashier@swiftpos.com', role: 'cashier' },
    { id: 'user_4', name: 'Jane Doe', email: 'jane.d@swiftpos.com', role: 'cashier' },
    { id: 'user_5', name: 'John Smith', email: 'john.s@swiftpos.com', role: 'storeman' },
];

// Seeded random number generator for deterministic mock data
const mulberry32 = (a: number) => {
  return () => {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  }
}
const seed = 12345;
const random = mulberry32(seed);

const cashiers = users.filter(u => u.role === 'cashier');

const generateSales = (): Sale[] => {
  const sales: Sale[] = [];
  // Use a fixed date to ensure consistency between server and client
  const now = new Date('2024-08-01T12:00:00Z');
  
  for (let i = 0; i < 500; i++) {
    const saleDate = subMinutes(subHours(subDays(now, Math.floor(i / 10)), Math.floor(random() * 24)), Math.floor(random() * 60));
    const numItems = Math.floor(random() * 5) + 1;
    let total = 0;
    const items = [];
    const cashier = cashiers[Math.floor(random() * cashiers.length)];

    for (let j = 0; j < numItems; j++) {
      const product = products[Math.floor(random() * products.length)];
      const quantity = Math.floor(random() * 3) + 1;
      const price = product.price;
      total += price * quantity;
      items.push({ 
        ...product, 
        quantity,
      });
    }

    const paymentMethods: Sale['paymentMethod'][] = ['cash', 'credit', 'on_credit'];
    const paymentMethod = paymentMethods[Math.floor(random() * paymentMethods.length)];

    sales.push({
      id: `sale_${i + 1}`,
      date: saleDate,
      items,
      total: parseFloat(total.toFixed(2)),
      cashierId: cashier.id,
      paymentMethod: paymentMethod,
      type: 'sale',
      creditClientId: paymentMethod === 'on_credit' ? `client_${Math.floor(random() * 4) + 1}` : undefined,
      creditCardSlipNumber: paymentMethod === 'credit' ? `slip_${Math.floor(random() * 100000)}` : undefined,
    });
  }
  return sales;
};

export let sales: Sale[] = generateSales();

// Logic to identify and mark aging products
const ninetyDaysAgo = subDays(new Date(), 90);
const soldProductIds = new Set(
  sales
    .filter(sale => new Date(sale.date) > ninetyDaysAgo)
    .flatMap(sale => sale.items.map(item => item.id))
);

products = products.map(product => {
  if (!soldProductIds.has(product.id)) {
    return { ...product, reorderDisabled: true };
  }
  return product;
});


export const creditClients: CreditClient[] = [
  { id: 'client_1', name: 'Stark Industries', contact: 'Tony Stark - C-123' },
  { id: 'client_2', name: 'Wayne Enterprises', contact: 'Bruce Wayne - C-456' },
  { id: 'client_3', name: 'Cyberdyne Systems', contact: 'Sarah Connor - C-789' },
  { id: 'client_4', name: 'Umbrella Corporation', contact: 'Alice Abernathy - C-101' },
];


export const expenses: Expense[] = [
    { id: 'exp_1', date: subDays(new Date(), 2), category: 'purchase', description: 'Stock replenishment - Snacks', amount: 350.75 },
    { id: 'exp_2', date: subDays(new Date(), 5), category: 'operational', description: 'Electricity Bill', amount: 150.00 },
    { id: 'exp_3', date: subDays(new Date(), 10), category: 'purchase', description: 'Stock replenishment - Beverages', amount: 520.50 },
    { id: 'exp_4', date: subDays(new Date(), 15), category: 'operational', description: 'Cleaning Services', amount: 80.00 },
    { id: 'exp_5', date: subDays(new Date(), 20), category: 'other', description: 'Marketing materials', amount: 120.00 },
];

export const incomes: Income[] = [
    { id: 'inc_1', date: subDays(new Date(), 40), category: 'loan', description: 'Bank loan for expansion', amount: 10000 },
    { id: 'inc_2', date: subDays(new Date(), 60), category: 'contribution', description: 'Director cash injection', amount: 5000 },
];
