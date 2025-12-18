import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useSettlements } from '@/hooks/useSettlements';
import { Eye, IndianRupee } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

export default function Settlements() {
  const { settlements, isLoading } = useSettlements();

  return (
    <DashboardLayout>
      <div className="space-y-8 animate-fade-in">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">Settlements</h1>
          <p className="text-muted-foreground mt-1">View all completed payment settlements</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Settlement History</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-3">
                {[...Array(5)].map((_, i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            ) : settlements.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <p>No settlements found. Settlements are created when you settle payments for drivers.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Driver</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead className="text-right">Amount</TableHead>
                      <TableHead></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {settlements.map((settlement) => (
                      <TableRow key={settlement.id}>
                        <TableCell>{format(new Date(settlement.settled_at), 'dd MMM yyyy, HH:mm')}</TableCell>
                        <TableCell className="font-medium">{settlement.driver?.name}</TableCell>
                        <TableCell>
                          <Badge variant={settlement.settlement_type === 'WEEKLY' ? 'default' : 'secondary'}>
                            {settlement.settlement_type === 'WEEKLY' ? 'Weekly (Batta)' : 'Monthly (Salary)'}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <span className="flex items-center justify-end font-medium">
                            <IndianRupee className="h-4 w-4" />
                            {Number(settlement.amount).toLocaleString()}
                          </span>
                        </TableCell>
                        <TableCell>
                          <Button asChild variant="ghost" size="sm">
                            <Link to={`/settlements/${settlement.id}`}>
                              <Eye className="h-4 w-4 mr-1" />
                              View
                            </Link>
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
