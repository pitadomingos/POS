import { products, categories } from "@/lib/data"
import ProductTable from "./components/product-table"

export default function ProductsPage() {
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
            <ProductTable initialProducts={products} categories={categories} />
        </div>
    )
}
