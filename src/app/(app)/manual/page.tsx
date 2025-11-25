
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/auth-context';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';

export default function ManualPage() {
  const { role } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (role !== 'admin' && role !== 'supervisor') {
      router.replace('/pos');
    }
  }, [role, router]);

  if (role !== 'admin' && role !== 'supervisor') {
    return null; // or a loading spinner
  }

  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-3xl font-bold font-headline tracking-tight">
          User Manual
        </h1>
        <p className="text-muted-foreground">
          Your guide to using SwiftPOS effectively.
        </p>
      </header>
      <Card>
        <CardHeader>
          <CardTitle>Getting Started</CardTitle>
          <CardDescription>
            This manual provides an overview of the key features and workflows in SwiftPOS.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[60vh]">
            <div className="prose prose-invert max-w-none pr-4">
              <h2>Roles and Permissions</h2>
              <p>
                SwiftPOS uses a role-based access control system to manage what users can see and do.
              </p>
              <ul>
                <li><strong>Admin:</strong> Has full access to all features, including settings, user management, and financials.</li>
                <li><strong>Supervisor:</strong> Can access the dashboard, manage inventory, and oversee cashier operations, including closing shifts and voiding sales.</li>
                <li><strong>Storeman:</strong> Primarily responsible for inventory management and product data.</li>
                <li><strong>Cashier:</strong> Focused role for processing sales at the Point of Sale.</li>
              </ul>

              <h2>Point of Sale (POS)</h2>
              <p>The POS screen is the primary interface for making sales.</p>
              <ol>
                <li><strong>Start a Shift:</strong> Supervisors or Admins can start a shift by declaring the initial cash float.</li>
                <li><strong>Add Products:</strong> Click on products in the grid or scan their barcodes to add them to the cart.</li>
                <li><strong>Manage Cart:</strong> Adjust quantities or remove items directly in the cart.</li>
                <li><strong>Process Payment:</strong> Click "Payment" to choose a method (Cash, Card, On Credit) and finalize the sale.</li>
                <li><strong>End of Day:</strong> At the end of a shift, a Supervisor or Admin must authorize the "End of Day" process to reconcile cash and log the shift details.</li>
              </ol>

              <h2>Dashboard</h2>
              <p>The dashboard provides a high-level overview of your store's performance. Key components include:</p>
              <ul>
                  <li><strong>Stats Cards:</strong> Quick snapshots of revenue, sales, and product counts.</li>
                  <li><strong>Sales Charts:</strong> Visualizations of sales trends over various time periods.</li>
                  <li><strong>AI Insights:</strong> Automated analysis of your sales data to identify trends and anomalies.</li>
                  <li><strong>Low Stock Alerts:</strong> A list of products that need to be re-stocked soon.</li>
              </ul>

              <h2>Financials (Admin Only)</h2>
              <p>
                The Financials page is where you can track income and expenses to get a clear picture of your store's profitability.
              </p>
              <ul>
                  <li><strong>Income vs. Expenses Chart:</strong> Visually track your cash flow over time.</li>
                  <li><strong>Expense Tracker:</strong> Log all operational costs, such as rent, utilities, and product purchases.</li>
                  <li><strong>Income Tracker:</strong> Record income from sources other than sales, like loans or contributions.</li>
              </ul>

              <h2>System Authorization Codes</h2>
              <p>For security, certain actions require a supervisor or admin to enter a special code. These codes are visible on the User Management page for Admins.</p>
              <ul>
                <li><strong>End of Day Code:</strong> <code>SUPERVISOR123</code></li>
                <li><strong>Void Sale Code:</strong> <code>VOID1234</code></li>
              </ul>
            </div>
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
}
