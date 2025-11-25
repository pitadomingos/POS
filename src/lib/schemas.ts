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
});

export type ProductFormValues = z.infer<typeof productSchema>;
