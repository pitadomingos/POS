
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
import { ArrowUpDown, Trash2, Banknote, Handshake, Briefcase } from "lucide-react"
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

import type { Income } from "@/lib/types"
import { IncomeForm } from "./income-form"
import { useToast } from "@/hooks/use-toast"
import { useSettings } from "@/contexts/settings-context"

export default function IncomeTracker({ initialIncomes }: { initialIncomes: Income[] }) {
  const { toast } = useToast()
  const { settings } = useSettings();

  const [incomes, setIncomes] = React.useState(initialIncomes)
  const [sorting, setSorting] = React.useState<SortingState>([])
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([])
  
  const [isDeleteAlertOpen, setIsDeleteAlertOpen] = React.useState(false)
  const [selectedIncome, setSelectedIncome] = React.useState<Income | null>(null)

  const handleFormSubmit = (incomeData: Income) => {
      const newIncome = { ...incomeData, id: `inc_${Date.now()}` }
      setIncomes([newIncome, ...incomes])
      toast({ title: "Income Added", description: `New income has been recorded.` })
  }
  
  const openDeleteAlert = (income: Income) => {
    setSelectedIncome(income)
    setIsDeleteAlertOpen(true)
  }

  const handleDeleteConfirm = () => {
    if (selectedIncome) {
      setIncomes(incomes.filter(p => p.id !== selectedIncome.id))
      toast({ title: "Income Deleted", description: `Income entry has been removed.`, variant: "destructive" })
    }
    setIsDeleteAlertOpen(false)
    setSelectedIncome(null)
  }
  
  const categoryIcons: { [key in Income['category']]: React.ElementType } = {
    loan: Banknote,
    contribution: Handshake,
    other: Briefcase,
  }

  const columns: ColumnDef<Income>[] = [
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
        const income = row.original
        return (
            <Button variant="ghost" size="icon" className="h-8 w-8 p-0" onClick={() => openDeleteAlert(income)}>
                <span className="sr-only">Delete income</span>
                <Trash2 className="h-4 w-4 text-destructive" />
            </Button>
        )
      },
    },
  ]

  const table = useReactTable({
    data: incomes,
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
  
  const totalIncomes = React.useMemo(() => {
    return incomes.reduce((total, income) => total + income.amount, 0);
  }, [incomes]);


  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
         <div className="lg:col-span-2">
            <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                        <CardTitle>Other Income</CardTitle>
                        <CardDescription>Income from sources other than sales.</CardDescription>
                    </div>
                    <Input
                    placeholder="Filter by description..."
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
                                <TableRow key={row.id}>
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
                </CardContent>
            </Card>
        </div>
        <div className="space-y-6">
             <Card>
                <CardHeader>
                    <CardTitle>Add New Income</CardTitle>
                    <CardDescription>Record a new income entry.</CardDescription>
                </CardHeader>
                <CardContent>
                    <IncomeForm onSubmit={handleFormSubmit} />
                </CardContent>
            </Card>
        </div>

      <AlertDialog open={isDeleteAlertOpen} onOpenChange={setIsDeleteAlertOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete this income record.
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
