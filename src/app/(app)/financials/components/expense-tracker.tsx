
"use client"

import * as React from "react"
import {
  ColumnDef,
  ColumnFiltersState,
  SortingState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table"
import { ArrowUpDown, ChevronDown, MoreHorizontal, PlusCircle, Trash2, Pencil, Banknote, ShoppingBag, Wrench } from "lucide-react"
import { format } from "date-fns"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

import type { Expense } from "@/lib/types"
import { ExpenseForm } from "./expense-form"
import { useToast } from "@/hooks/use-toast"
import { useSettings } from "@/contexts/settings-context"

export default function ExpenseTracker({ initialExpenses }: { initialExpenses: Expense[] }) {
  const { toast } = useToast()
  const { settings } = useSettings();

  const [expenses, setExpenses] = React.useState(initialExpenses)
  const [sorting, setSorting] = React.useState<SortingState>([])
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([])
  
  const [isFormOpen, setIsFormOpen] = React.useState(false)
  const [isDeleteAlertOpen, setIsDeleteAlertOpen] = React.useState(false)
  const [selectedExpense, setSelectedExpense] = React.useState<Expense | null>(null)

  const handleFormSubmit = (expenseData: Expense) => {
    if (selectedExpense) {
      // Edit
      setExpenses(expenses.map(p => p.id === expenseData.id ? expenseData : p))
      toast({ title: "Expense Updated", description: `Expense entry has been updated.` })
    } else {
      // Add
      const newExpense = { ...expenseData, id: `exp_${Date.now()}` }
      setExpenses([newExpense, ...expenses])
      toast({ title: "Expense Added", description: `New expense has been recorded.` })
    }
    setIsFormOpen(false)
    setSelectedExpense(null)
  }
  
  const openFormForNew = () => {
    setSelectedExpense(null)
    setIsFormOpen(true)
  }

  const openDeleteAlert = (expense: Expense) => {
    setSelectedExpense(expense)
    setIsDeleteAlertOpen(true)
  }

  const handleDeleteConfirm = () => {
    if (selectedExpense) {
      setExpenses(expenses.filter(p => p.id !== selectedExpense.id))
      toast({ title: "Expense Deleted", description: `Expense entry has been removed.`, variant: "destructive" })
    }
    setIsDeleteAlertOpen(false)
    setSelectedExpense(null)
  }
  
  const categoryIcons: { [key in Expense['category']]: React.ElementType } = {
    purchase: ShoppingBag,
    operational: Wrench,
    other: Banknote,
  }

  const columns: ColumnDef<Expense>[] = [
    {
      accessorKey: "date",
      header: ({ column }) => (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Date
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => {
        return <div>{format(new Date(row.original.date), 'PP')}</div>
      },
    },
    {
      accessorKey: "description",
      header: "Description",
      cell: ({ row }) => <div className="font-medium">{row.original.description}</div>,
    },
    {
        accessorKey: "category",
        header: "Category",
        cell: ({ row }) => {
            const category = row.original.category;
            const Icon = categoryIcons[category];
            return (
                <Badge variant="secondary" className="capitalize">
                    <Icon className="mr-2 h-3.5 w-3.5"/>
                    {category}
                </Badge>
            )
        }
    },
    {
      accessorKey: "amount",
      header: () => <div className="text-right">Amount</div>,
      cell: ({ row }) => {
        const amount = parseFloat(row.getValue("amount"))
        const formatted = new Intl.NumberFormat("en-US", {
          style: "currency",
          currency: "USD",
          currencyDisplay: 'symbol',
        }).format(amount)
        return <div className="text-right font-medium">{formatted.replace('$', settings.currency)}</div>
      },
    },
    {
      id: "actions",
      enableHiding: false,
      cell: ({ row }) => {
        const expense = row.original
        return (
            <Button variant="ghost" size="icon" className="h-8 w-8 p-0" onClick={() => openDeleteAlert(expense)}>
                <span className="sr-only">Delete expense</span>
                <Trash2 className="h-4 w-4 text-destructive" />
            </Button>
        )
      },
    },
  ]

  const table = useReactTable({
    data: expenses,
    columns,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    state: {
      sorting,
      columnFilters,
    },
  })
  
  const totalExpenses = React.useMemo(() => {
    return expenses.reduce((total, expense) => total + expense.amount, 0);
  }, [expenses]);


  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
            <Card>
                <CardHeader>
                    <Input
                    placeholder="Filter expenses by description..."
                    value={(table.getColumn("description")?.getFilterValue() as string) ?? ""}
                    onChange={(event) =>
                        table.getColumn("description")?.setFilterValue(event.target.value)
                    }
                    className="max-w-sm"
                    />
                </CardHeader>
                <CardContent>
                    <div className="rounded-md border">
                        <Table>
                        <TableHeader>
                            {table.getHeaderGroups().map((headerGroup) => (
                            <TableRow key={headerGroup.id}>
                                {headerGroup.headers.map((header) => {
                                return (
                                    <TableHead key={header.id}>
                                    {header.isPlaceholder
                                        ? null
                                        : flexRender(
                                            header.column.columnDef.header,
                                            header.getContext()
                                        )}
                                    </TableHead>
                                )
                                })}
                            </TableRow>
                            ))}
                        </TableHeader>
                        <TableBody>
                            {table.getRowModel().rows?.length ? (
                            table.getRowModel().rows.map((row) => (
                                <TableRow
                                key={row.id}
                                data-state={row.getIsSelected() && "selected"}
                                >
                                {row.getVisibleCells().map((cell) => (
                                    <TableCell key={cell.id}>
                                    {flexRender(
                                        cell.column.columnDef.cell,
                                        cell.getContext()
                                    )}
                                    </TableCell>
                                ))}
                                </TableRow>
                            ))
                            ) : (
                            <TableRow>
                                <TableCell
                                colSpan={columns.length}
                                className="h-24 text-center"
                                >
                                No results.
                                </TableCell>
                            </TableRow>
                            )}
                        </TableBody>
                        </Table>
                    </div>
                     <div className="flex items-center justify-end space-x-2 py-4">
                        <Button
                        variant="outline"
                        size="sm"
                        onClick={() => table.previousPage()}
                        disabled={!table.getCanPreviousPage()}
                        >
                        Previous
                        </Button>
                        <Button
                        variant="outline"
                        size="sm"
                        onClick={() => table.nextPage()}
                        disabled={!table.getCanNextPage()}
                        >
                        Next
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </div>
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>Total Expenses</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-3xl font-bold">{settings.currency}{totalExpenses.toFixed(2)}</p>
                </CardContent>
            </Card>
             <Card>
                <CardHeader>
                    <CardTitle>Add New Expense</CardTitle>
                    <CardDescription>Record a new purchase or operational cost.</CardDescription>
                </CardHeader>
                <CardContent>
                    <ExpenseForm onSubmit={handleFormSubmit} />
                </CardContent>
            </Card>
        </div>

      <AlertDialog open={isDeleteAlertOpen} onOpenChange={setIsDeleteAlertOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete this expense record.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteConfirm}>Continue</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
