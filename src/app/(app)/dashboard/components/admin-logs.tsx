import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Shield, Clock } from 'lucide-react';

const mockLogs = [
    { id: 1, user: 'Admin', action: 'Logged in', timestamp: '2024-07-30 09:00:15' },
    { id: 2, user: 'JaneDoe', action: 'Processed sale #54321', timestamp: '2024-07-30 09:05:42' },
    { id: 3, user: 'Admin', action: 'Updated product: Quantum-Cola', timestamp: '2024-07-30 09:15:03' },
    { id: 4, user: 'JohnSmith', action: 'Processed sale #54322', timestamp: '2024-07-30 09:20:11' },
    { id: 5, user: 'Admin', action: 'Generated end-of-day report', timestamp: '2024-07-30 17:00:00' },
    { id: 6, user: 'JaneDoe', action: 'Created quotation #Q-789', timestamp: '2024-07-30 17:05:23' },
];

export default function AdminLogs() {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Shield className="w-6 h-6 text-primary" />
          <CardTitle className="font-headline">Admin Activity Logs</CardTitle>
        </div>
        <CardDescription>
          Recent system and user activities. (Visible to admins only)
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-64">
          <div className="space-y-4">
            {mockLogs.map((log) => (
              <div key={log.id} className="flex items-start gap-3">
                <Clock className="h-4 w-4 text-muted-foreground mt-1" />
                <div className="flex-1">
                  <p className="text-sm">
                    <span className="font-semibold">{log.user}</span>: {log.action}
                  </p>
                  <p className="text-xs text-muted-foreground">{log.timestamp}</p>
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
