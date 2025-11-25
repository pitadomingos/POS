
'use client';

import { useFieldArray, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { useSettings } from '@/contexts/settings-context';
import { settingsSchema, type SettingsFormValues } from '@/lib/schemas';
import { Trash2, PlusCircle } from 'lucide-react';
import { Separator } from '@/components/ui/separator';

function CategoryManager({ name, label, control, fields }: any) {
    const { append, remove } = useFieldArray({ control, name });

    return (
        <div>
            <FormLabel>{label}</FormLabel>
            <div className="space-y-2 mt-2">
                {fields.map((field: any, index: number) => (
                     <FormField
                        key={field.id}
                        control={control}
                        name={`${name}.${index}.name`}
                        render={({ field }) => (
                            <FormItem className="flex items-center gap-2">
                                <FormControl>
                                    <Input {...field} placeholder="Category name" />
                                </FormControl>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => remove(index)}
                                >
                                    <Trash2 className="h-4 w-4 text-destructive" />
                                </Button>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                ))}
                 <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => append({ id: `new_${Date.now()}`, name: '' })}
                >
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Add Category
                </Button>
            </div>
        </div>
    );
}

export function SystemConfigForm() {
  const { settings, saveSettings } = useSettings();
  const { toast } = useToast();

  const form = useForm<SettingsFormValues>({
    resolver: zodResolver(settingsSchema),
    values: {
        ...settings
    },
  });

  const { fields: productCatFields, ...productCatArray } = useFieldArray({ control: form.control, name: "productCategories" });
  const { fields: incomeCatFields, ...incomeCatArray } = useFieldArray({ control: form.control, name: "incomeCategories" });
  const { fields: expenseCatFields, ...expenseCatArray } = useFieldArray({ control: form.control, name: "expenseCategories" });

  function handleFormSubmit(data: SettingsFormValues) {
    saveSettings(data);
    toast({
      title: 'Configuration Saved',
      description: 'System configurations have been updated.',
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>System Configuration</CardTitle>
        <CardDescription>Manage system-wide categories and options.</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleFormSubmit)} className="space-y-8">
            <CategoryManager 
                name="productCategories"
                label="Product Categories"
                control={form.control}
                fields={productCatFields}
                {...productCatArray}
            />
            <Separator />
            <CategoryManager 
                name="incomeCategories"
                label="Income Categories"
                control={form.control}
                fields={incomeCatFields}
                {...incomeCatArray}
            />
            <Separator />
             <CategoryManager 
                name="expenseCategories"
                label="Expense Categories"
                control={form.control}
                fields={expenseCatFields}
                {...expenseCatArray}
            />

            <Button type="submit">Save Configurations</Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
