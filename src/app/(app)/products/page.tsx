
"use client";

import { products } from "@/lib/data"
import ProductTable from "./components/product-table"
import { useSettings } from "@/contexts/settings-context";

export default function ProductsPage() {
    const { settings } = useSettings();
    return (
        <div className="flex flex-col gap-6">
            <header>
                <h1 className="text-3xl font-bold font-headline tracking-tight">
                    Product Management
                </h1>
                <p className="text-muted-foreground">
                    Add, edit, and manage your store's products.
                </p>
            </header>
            <ProductTable initialProducts={products} categories={settings.productCategories} />
        </div>
    )
}
