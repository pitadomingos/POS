"use client";

import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { ScanBarcode } from 'lucide-react';
import { useAuth, UserRole } from '@/contexts/auth-context';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const { toast } = useToast();
  const [role, setRole] = useState<UserRole>('cashier');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    login(role);

    if (role === 'cashier') {
      try {
        await document.documentElement.requestFullscreen();
        router.push('/pos');
      } catch (err) {
        // Fullscreen was denied or is not supported
        console.error('Fullscreen request failed:', err);
        toast({
          variant: 'destructive',
          title: 'Fullscreen Required',
          description: 'Cashier role requires fullscreen mode. Please allow it to proceed.',
        });
        // Log out if fullscreen is a hard requirement and was denied.
        // logout(); 
        // For now, we'll proceed to POS anyway, but this is where you'd handle it.
         router.push('/pos');
      }
    } else {
      router.push('/dashboard');
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
      <div className="absolute inset-0 -z-10 h-full w-full bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:14px_24px]"></div>
      <div className="flex items-center gap-3 mb-8">
        <ScanBarcode className="h-10 w-10 text-primary" />
        <h1 className="text-4xl font-headline font-bold text-foreground">
          SwiftPOS
        </h1>
      </div>
      <Card className="w-full max-w-md shadow-2xl">
        <form onSubmit={handleLogin}>
          <CardHeader>
            <CardTitle className="text-2xl font-headline">Login</CardTitle>
            <CardDescription>
              Select a role to access the POS system.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
             <RadioGroup
                defaultValue="cashier"
                onValueChange={(value: UserRole) => setRole(value)}
              >
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <Label htmlFor="role-admin" className={`border rounded-md p-4 flex flex-col items-center justify-center gap-2 cursor-pointer hover:bg-accent hover:text-accent-foreground ${role === 'admin' ? 'bg-accent text-accent-foreground ring-2 ring-ring' : ''}`}>
                      <RadioGroupItem value="admin" id="role-admin" className="sr-only" />
                      <span>Admin</span>
                  </Label>
                   <Label htmlFor="role-supervisor" className={`border rounded-md p-4 flex flex-col items-center justify-center gap-2 cursor-pointer hover:bg-accent hover:text-accent-foreground ${role === 'supervisor' ? 'bg-accent text-accent-foreground ring-2 ring-ring' : ''}`}>
                      <RadioGroupItem value="supervisor" id="role-supervisor" className="sr-only" />
                      <span>Supervisor</span>
                  </Label>
                   <Label htmlFor="role-storeman" className={`border rounded-md p-4 flex flex-col items-center justify-center gap-2 cursor-pointer hover:bg-accent hover:text-accent-foreground ${role === 'storeman' ? 'bg-accent text-accent-foreground ring-2 ring-ring' : ''}`}>
                      <RadioGroupItem value="storeman" id="role-storeman" className="sr-only" />
                      <span>Storeman</span>
                  </Label>
                   <Label htmlFor="role-cashier" className={`border rounded-md p-4 flex flex-col items-center justify-center gap-2 cursor-pointer hover:bg-accent hover:text-accent-foreground ${role === 'cashier' ? 'bg-accent text-accent-foreground ring-2 ring-ring' : ''}`}>
                      <RadioGroupItem value="cashier" id="role-cashier" className="sr-only" />
                      <span>Cashier</span>
                  </Label>
                </div>
              </RadioGroup>
          </CardContent>
          <CardFooter>
            <Button type="submit" className="w-full font-bold">
              Sign In as <span className="capitalize ml-1">{role}</span>
            </Button>
          </CardFooter>
        </form>
      </Card>
      <p className="text-muted-foreground text-center text-sm mt-8">
        A modern Point of Sale solution.
      </p>
    </div>
  );
}
