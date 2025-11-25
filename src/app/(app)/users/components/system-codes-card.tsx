import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ShieldCheck, Copy } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

// In a real app, these would come from a secure config/backend
const CLOSE_SHIFT_AUTHORIZATION_CODE = "SUPERVISOR123";
const VOID_AUTHORIZATION_CODE = "VOID1234";

export default function SystemCodesCard() {
    const { toast } = useToast();

    const copyToClipboard = (code: string, label: string) => {
        navigator.clipboard.writeText(code);
        toast({
            title: "Code Copied",
            description: `${label} code has been copied to your clipboard.`,
        });
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2 font-headline">
                    <ShieldCheck className="w-6 h-6 text-primary"/>
                    System Authorization Codes
                </CardTitle>
                <CardDescription>
                    These are the system-wide codes for authorizing sensitive actions.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="flex items-center gap-2">
                    <div className="flex-grow">
                        <p className="text-sm font-medium">End of Day / Shift Close</p>
                        <p className="text-xs text-muted-foreground">Used to close a cashier's shift.</p>
                    </div>
                     <div className="flex items-center gap-1 w-52">
                        <Input readOnly value={CLOSE_SHIFT_AUTHORIZATION_CODE} className="font-mono"/>
                        <Button variant="ghost" size="icon" onClick={() => copyToClipboard(CLOSE_SHIFT_AUTHORIZATION_CODE, "Shift Close")}>
                            <Copy className="h-4 w-4"/>
                        </Button>
                    </div>
                </div>
                 <div className="flex items-center gap-2">
                    <div className="flex-grow">
                        <p className="text-sm font-medium">Void Sale</p>
                        <p className="text-xs text-muted-foreground">Used to void a completed transaction.</p>
                    </div>
                    <div className="flex items-center gap-1 w-52">
                        <Input readOnly value={VOID_AUTHORIZATION_CODE} className="font-mono"/>
                        <Button variant="ghost" size="icon" onClick={() => copyToClipboard(VOID_AUTHORIZATION_CODE, "Void Sale")}>
                            <Copy className="h-4 w-4"/>
                        </Button>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}