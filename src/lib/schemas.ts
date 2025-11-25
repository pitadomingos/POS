
import { z } from 'zod';

export const productSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(2, {
    message: 'Product name must be at least 2 characters.',
  }),
  category: z.string().min(1, { message: 'Please select a category.' }),
  price: z.coerce.number().min(0.01, { message: 'Price must be positive.' }),
  stock: z.coerce.number().int().min(0, { message: 'Stock cannot be negative.' }),
  barcode: z.string().min(4, { message: 'Barcode seems too short.' }),
  minStock: z.coerce.number().int().min(0, { message: 'Min stock cannot be negative.' }).optional(),
  maxStock: z.coerce.number().int().min(0, { message: 'Max stock cannot be negative.' }).optional(),
});

export type ProductFormValues = z.infer<typeof productSchema>;

const categorySchema = z.object({
  id: z.string(),
  name: z.string().min(2, { message: 'Category name must be at least 2 characters.' }),
});

export const settingsSchema = z.object({
  storeName: z.string().min(2, { message: 'Store name must be at least 2 characters.' }),
  address: z.string().min(5, { message: 'Address seems too short.' }),
  contact: z.string().min(5, { message: 'Contact info seems too short.' }),
  currency: z.string().min(1, { message: 'Currency symbol is required.' }).max(3, { message: 'Currency symbol is too long.'}),
  productCategories: z.array(categorySchema).optional(),
  incomeCategories: z.array(categorySchema).optional(),
  expenseCategories: z.array(categorySchema).optional(),
});

export type SettingsFormValues = z.infer<typeof settingsSchema>;


export const userSchema = z.object({
    id: z.string().optional(),
    name: z.string().min(2, {
        message: "Name must be at least 2 characters.",
    }),
    email: z.string().email({
        message: "Please enter a valid email address.",
    }),
    role: z.enum(['admin', 'supervisor', 'storeman', 'cashier'], {
        required_error: "You need to select a user role.",
    }),
});

export type UserFormValues = z.infer<typeof userSchema>;

export const clientSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(2, {
    message: 'Client name must be at least 2 characters.',
  }),
  contact: z.string().min(2, {
    message: 'Contact info must be at least 2 characters.',
  }),
});

export type ClientFormValues = z.infer<typeof clientSchema>;


export const expenseSchema = z.object({
  description: z.string().min(3, { message: 'Description is too short.' }),
  amount: z.coerce.number().min(0.01, { message: 'Amount must be positive.' }),
  category: z.string({ required_error: 'Please select a category.' }).min(1, { message: 'Please select a category.' }),
});

export type ExpenseFormValues = z.infer<typeof expenseSchema>;

export const incomeSchema = z.object({
  description: z.string().min(3, { message: 'Description is too short.' }),
  amount: z.coerce.number().min(0.01, { message: 'Amount must be positive.' }),
  category: z.string({ required_error: 'Please select a category.' }).min(1, { message: 'Please select a category.' }),
});

export type IncomeFormValues = z.infer<typeof incomeSchema>;
