import { useState } from 'react';
import { format } from 'date-fns';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { useTrips } from '@/hooks/useTrips';
import { useDrivers } from '@/hooks/useDrivers';
import { useRoutes } from '@/hooks/useRoutes';
import { Plus, Trash2, IndianRupee, CheckCircle, XCircle, ArrowRight } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

export default function Trips() {
  const { trips, isLoading, createTrip, deleteTrip } = useTrips();
  const { drivers } = useDrivers();
  const { routes } = useRoutes();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [driverId, setDriverId] = useState('');
  const [routeId, setRouteId] = useState('');
  const [vehicleNumber, setVehicleNumber] = useState('');
  const [tripDate, setTripDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [tripCount, setTripCount] = useState('1');

  const resetForm = () => {
    setDriverId('');
    setRouteId('');
    setVehicleNumber('');
    setTripDate(format(new Date(), 'yyyy-MM-dd'));
    setTripCount('1');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await createTrip.mutateAsync({
      driver_id: driverId,
      route_id: routeId,
      vehicle_number: vehicleNumber,
      trip_date: tripDate,
      trip_count: Number(tripCount),
    });
    setIsDialogOpen(false);
    resetForm();
  };

  return (
    <DashboardLayout>
      <div className="space-y-8 animate-fade-in">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-display font-bold text-foreground">Trips</h1>
            <p className="text-muted-foreground mt-1">Record and manage completed trips</p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={(open) => { setIsDialogOpen(open); if (!open) resetForm(); }}>
            <DialogTrigger asChild>
              <Button disabled={drivers.length === 0 || routes.length === 0}>
                <Plus className="h-4 w-4 mr-2" />
                Record Trip
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Record New Trip</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="driver">Driver</Label>
                  <Select value={driverId} onValueChange={setDriverId} required>
                    <SelectTrigger>
                      <SelectValue placeholder="Select driver" />
                    </SelectTrigger>
                    <SelectContent>
                      {drivers.map((driver) => (
                        <SelectItem key={driver.id} value={driver.id}>
                          {driver.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="route">Route</Label>
                  <Select value={routeId} onValueChange={setRouteId} required>
                    <SelectTrigger>
                      <SelectValue placeholder="Select route" />
                    </SelectTrigger>
                    <SelectContent>
                      {routes.map((route) => (
                        <SelectItem key={route.id} value={route.id}>
                          {route.origin} → {route.destination} (₹{Number(route.batta_per_trip) + Number(route.salary_per_trip)}/trip)
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="vehicle">Vehicle Number</Label>
                    <Input
                      id="vehicle"
                      value={vehicleNumber}
                      onChange={(e) => setVehicleNumber(e.target.value.toUpperCase())}
                      placeholder="AP39VD6284"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="tripCount">Number of Trips</Label>
                    <Input
                      id="tripCount"
                      type="number"
                      min="1"
                      value={tripCount}
                      onChange={(e) => setTripCount(e.target.value)}
                      required
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="date">Trip Date</Label>
                  <Input
                    id="date"
                    type="date"
                    value={tripDate}
                    onChange={(e) => setTripDate(e.target.value)}
                    required
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={createTrip.isPending || !driverId || !routeId}>
                    {createTrip.isPending ? 'Recording...' : 'Record Trip'}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {(drivers.length === 0 || routes.length === 0) && (
          <Card className="border-warning/50 bg-warning/10">
            <CardContent className="pt-6">
              <p className="text-sm text-warning-foreground">
                {drivers.length === 0 && routes.length === 0
                  ? 'Please add drivers and routes before recording trips.'
                  : drivers.length === 0
                  ? 'Please add drivers before recording trips.'
                  : 'Please add routes before recording trips.'}
              </p>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle>All Trips</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-3">
                {[...Array(5)].map((_, i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            ) : trips.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <p>No trips recorded yet.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Driver</TableHead>
                      <TableHead>Route</TableHead>
                      <TableHead>Vehicle</TableHead>
                      <TableHead className="text-right">Trips</TableHead>
                      <TableHead className="text-right">Batta</TableHead>
                      <TableHead className="text-right">Salary</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {trips.map((trip) => (
                      <TableRow key={trip.id}>
                        <TableCell>{format(new Date(trip.trip_date), 'dd MMM yyyy')}</TableCell>
                        <TableCell className="font-medium">{trip.driver?.name}</TableCell>
                        <TableCell>
                          <span className="flex items-center gap-1 text-sm">
                            {trip.route?.origin}
                            <ArrowRight className="h-3 w-3 text-muted-foreground" />
                            {trip.route?.destination}
                          </span>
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
                          <div className="flex gap-1">
                            {trip.batta_settled ? (
                              <Badge variant="default" className="text-xs">
                                <CheckCircle className="h-3 w-3 mr-1" />
                                B
                              </Badge>
                            ) : trip.batta_amount > 0 ? (
                              <Badge variant="outline" className="text-xs">
                                <XCircle className="h-3 w-3 mr-1" />
                                B
                              </Badge>
                            ) : null}
                            {trip.salary_settled ? (
                              <Badge variant="default" className="text-xs">
                                <CheckCircle className="h-3 w-3 mr-1" />
                                S
                              </Badge>
                            ) : trip.salary_amount > 0 ? (
                              <Badge variant="outline" className="text-xs">
                                <XCircle className="h-3 w-3 mr-1" />
                                S
                              </Badge>
                            ) : null}
                          </div>
                        </TableCell>
                        <TableCell>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button variant="ghost" size="sm" disabled={trip.batta_settled || trip.salary_settled}>
                                <Trash2 className="h-4 w-4 text-destructive" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Delete Trip</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Are you sure you want to delete this trip? This action cannot be undone.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => deleteTrip.mutate(trip.id)}
                                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                >
                                  Delete
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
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
