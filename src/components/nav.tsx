"use client";

import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  Warehouse,
  LogOut,
  ScanBarcode,
  Settings,
  Users,
  Building2,
  Banknote,
  BookUser,
} from 'lucide-react';
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  SidebarSeparator,
} from '@/components/ui/sidebar';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/auth-context';

const navItems = [
  { href: '/dashboard', icon: LayoutDashboard, label: 'Dashboard', roles: ['admin', 'supervisor'] },
  { href: '/pos', icon: ShoppingCart, label: 'Point of Sale', roles: ['admin', 'supervisor', 'cashier'] },
  { href: '/products', icon: Package, label: 'Products', roles: ['admin', 'storeman'] },
  { href: '/inventory', icon: Warehouse, label: 'Inventory', roles: ['admin', 'supervisor', 'storeman'] },
  { href: '/clients', icon: Building2, label: 'Clients', roles: ['admin'] },
  { href: '/financials', icon: Banknote, label: 'Financials', roles: ['admin'] },
  { href: '/manual', icon: BookUser, label: 'User Manual', roles: ['admin', 'supervisor'] },
  { href: '/settings', icon: Settings, label: 'Settings', roles: ['admin'] },
  { href: '/users', icon: Users, label: 'User Management', roles: ['admin'] },
];

export function Nav() {
  const pathname = usePathname();
  const router = useRouter();
  const { role, logout } = useAuth();

  const handleLogout = () => {
    logout();
    router.push('/');
  }

  const availableNavItems = navItems.filter(item => role && item.roles.includes(role));

  return (
    <Sidebar className="border-r">
      <SidebarHeader>
        <div className="flex items-center gap-2">
          <ScanBarcode className="w-8 h-8 text-primary" />
          <h1 className="text-xl font-headline font-semibold">SwiftPOS</h1>
        </div>
      </SidebarHeader>
      <SidebarContent className="p-2">
        <SidebarMenu>
          {availableNavItems.map((item) => (
            <SidebarMenuItem key={item.label}>
              <SidebarMenuButton
                asChild
                isActive={pathname.endsWith(item.href)}
                onClick={() => router.push(item.href)}
                tooltip={{ children: item.label, side: 'right' }}
              >
                <a>
                  <item.icon />
                  <span>{item.label}</span>
                </a>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
      <SidebarSeparator />
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              onClick={handleLogout}
              tooltip={{ children: 'Logout', side: 'right' }}
            >
              <LogOut />
              <span>Logout</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
