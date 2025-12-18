import { useParams, Link } from 'react-router-dom';
import { format } from 'date-fns';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useSettlement } from '@/hooks/useSettlements';
import { ArrowLeft, IndianRupee, ArrowRight } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

export default function SettlementDetail() {
  const { id } = useParams<{ id: string }>();
  const { data: settlement, isLoading } = useSettlement(id!);

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="space-y-6">
          <Skeleton className="h-10 w-48" />
          <Skeleton className="h-32" />
          <Skeleton className="h-64" />
        </div>
      </DashboardLayout>
    );
  }

  if (!settlement) {
    return (
      <DashboardLayout>
        <div className="text-center py-12">
          <h2 className="text-xl font-semibold">Settlement not found</h2>
          <Button asChild className="mt-4">
            <Link to="/settlements">Back to Settlements</Link>
          </Button>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-8 animate-fade-in">
        <div className="flex items-center gap-4">
          <Button asChild variant="ghost" size="sm">
            <Link to="/settlements">
              <ArrowLeft className="h-4 w-4 mr-1" />
              Back
            </Link>
          </Button>
          <div>
            <h1 className="text-3xl font-display font-bold text-foreground">Settlement Details</h1>
            <p className="text-muted-foreground mt-1">
              {format(new Date(settlement.settled_at), 'dd MMM yyyy, HH:mm')}
            </p>
          </div>
        </div>

        {/* Summary Card */}
        <Card>
          <CardHeader>
            <CardTitle>Settlement Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-6 md:grid-cols-3">
              <div>
                <p className="text-sm text-muted-foreground">Driver</p>
                <p className="text-lg font-semibold">{settlement.driver?.name}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Settlement Type</p>
                <Badge variant={settlement.settlement_type === 'WEEKLY' ? 'default' : 'secondary'} className="mt-1">
                  {settlement.settlement_type === 'WEEKLY' ? 'Weekly (Batta)' : 'Monthly (Salary)'}
                </Badge>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Amount</p>
                <p className="text-2xl font-bold flex items-center text-accent">
                  <IndianRupee className="h-5 w-5" />
                  {Number(settlement.amount).toLocaleString()}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Trips Included */}
        <Card>
          <CardHeader>
            <CardTitle>Trips Included</CardTitle>
            <CardDescription>All trips that were settled in this payment</CardDescription>
          </CardHeader>
          <CardContent>
            {settlement.items && settlement.items.length > 0 ? (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Trip Date</TableHead>
                      <TableHead>Route</TableHead>
                      <TableHead>Component</TableHead>
                      <TableHead className="text-right">Amount</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {settlement.items.map((item: any) => (
                      <TableRow key={item.id}>
                        <TableCell>
                          {item.trip?.trip_date 
                            ? format(new Date(item.trip.trip_date), 'dd MMM yyyy')
                            : 'N/A'}
                        </TableCell>
                        <TableCell>
                          {item.trip?.route ? (
                            <span className="flex items-center gap-1">
                              {item.trip.route.origin}
                              <ArrowRight className="h-3 w-3 text-muted-foreground" />
                              {item.trip.route.destination}
                            </span>
                          ) : 'N/A'}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{item.component}</Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <span className="flex items-center justify-end">
                            <IndianRupee className="h-3 w-3" />
                            {Number(item.amount).toLocaleString()}
                          </span>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            ) : (
              <p className="text-center py-4 text-muted-foreground">No trip details available</p>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
