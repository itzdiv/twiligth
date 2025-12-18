import { useParams, Link } from 'react-router-dom';
import { format } from 'date-fns';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useDriver } from '@/hooks/useDrivers';
import { useTrips } from '@/hooks/useTrips';
import { useSettlements } from '@/hooks/useSettlements';
import { ArrowLeft, IndianRupee, Calendar, Clock, CheckCircle, XCircle } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

const paymentModeLabels = {
  BATTA_ONLY: 'Batta Only',
  SALARY_ONLY: 'Salary Only',
  BATTA_AND_SALARY: 'Batta + Salary',
};

export default function DriverDetail() {
  const { id } = useParams<{ id: string }>();
  const { data: driver, isLoading: driverLoading } = useDriver(id!);
  const { trips, isLoading: tripsLoading } = useTrips(id);
  const { settleWeekly, settleMonthly } = useSettlements();

  if (driverLoading) {
    return (
      <DashboardLayout>
        <div className="space-y-6">
          <Skeleton className="h-10 w-48" />
          <div className="grid gap-4 md:grid-cols-3">
            <Skeleton className="h-32" />
            <Skeleton className="h-32" />
            <Skeleton className="h-32" />
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (!driver) {
    return (
      <DashboardLayout>
        <div className="text-center py-12">
          <h2 className="text-xl font-semibold">Driver not found</h2>
          <Button asChild className="mt-4">
            <Link to="/drivers">Back to Drivers</Link>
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
            <Link to="/drivers">
              <ArrowLeft className="h-4 w-4 mr-1" />
              Back
            </Link>
          </Button>
          <div>
            <h1 className="text-3xl font-display font-bold text-foreground">{driver.name}</h1>
            <Badge variant="outline" className="mt-1">
              {paymentModeLabels[driver.payment_mode]}
            </Badge>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pending Batta (Weekly)</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold flex items-center">
                <IndianRupee className="h-5 w-5" />
                {driver.pending_batta.toLocaleString()}
              </div>
              <Button
                className="mt-4 w-full"
                variant="outline"
                disabled={driver.pending_batta === 0 || settleWeekly.isPending}
                onClick={() => settleWeekly.mutate(driver.id)}
              >
                {settleWeekly.isPending ? 'Processing...' : 'Settle Weekly'}
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pending Salary (Monthly)</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold flex items-center">
                <IndianRupee className="h-5 w-5" />
                {driver.pending_salary.toLocaleString()}
              </div>
              <Button
                className="mt-4 w-full"
                variant="outline"
                disabled={driver.pending_salary === 0 || settleMonthly.isPending}
                onClick={() => settleMonthly.mutate(driver.id)}
              >
                {settleMonthly.isPending ? 'Processing...' : 'Settle Monthly'}
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Trips</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{driver.total_trips}</div>
            </CardContent>
          </Card>
        </div>

        {/* Trip History */}
        <Card>
          <CardHeader>
            <CardTitle>Trip History</CardTitle>
            <CardDescription>All trips completed by this driver</CardDescription>
          </CardHeader>
          <CardContent>
            {tripsLoading ? (
              <div className="space-y-3">
                {[...Array(5)].map((_, i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            ) : trips.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <p>No trips recorded yet.</p>
                <Button asChild className="mt-4">
                  <Link to="/trips">Record Trip</Link>
                </Button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Route</TableHead>
                      <TableHead>Vehicle</TableHead>
                      <TableHead className="text-right">Trips</TableHead>
                      <TableHead className="text-right">Batta</TableHead>
                      <TableHead className="text-right">Salary</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {trips.map((trip) => (
                      <TableRow key={trip.id}>
                        <TableCell>{format(new Date(trip.trip_date), 'dd MMM yyyy')}</TableCell>
                        <TableCell>
                          {trip.route?.origin} → {trip.route?.destination}
                        </TableCell>
                        <TableCell>{trip.vehicle_number}</TableCell>
                        <TableCell className="text-right">{trip.trip_count}</TableCell>
                        <TableCell className="text-right">
                          <span className="flex items-center justify-end">
                            <IndianRupee className="h-3 w-3" />
                            {Number(trip.batta_amount).toLocaleString()}
                          </span>
                        </TableCell>
                        <TableCell className="text-right">
                          <span className="flex items-center justify-end">
                            <IndianRupee className="h-3 w-3" />
                            {Number(trip.salary_amount).toLocaleString()}
                          </span>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            {trip.batta_settled ? (
                              <Badge variant="default" className="text-xs">
                                <CheckCircle className="h-3 w-3 mr-1" />
                                Batta
                              </Badge>
                            ) : trip.batta_amount > 0 ? (
                              <Badge variant="outline" className="text-xs">
                                <XCircle className="h-3 w-3 mr-1" />
                                Batta
                              </Badge>
                            ) : null}
                            {trip.salary_settled ? (
                              <Badge variant="default" className="text-xs">
                                <CheckCircle className="h-3 w-3 mr-1" />
                                Salary
                              </Badge>
                            ) : trip.salary_amount > 0 ? (
                              <Badge variant="outline" className="text-xs">
                                <XCircle className="h-3 w-3 mr-1" />
                                Salary
                              </Badge>
                            ) : null}
                          </div>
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
