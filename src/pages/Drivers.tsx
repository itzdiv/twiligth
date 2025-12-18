import { useState } from 'react';
import { Link } from 'react-router-dom';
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
import { useDrivers } from '@/hooks/useDrivers';
import { PaymentMode } from '@/types/database';
import { Plus, Eye, Pencil, Trash2, IndianRupee } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

const paymentModeLabels = {
  BATTA_ONLY: 'Batta Only',
  SALARY_ONLY: 'Salary Only',
  BATTA_AND_SALARY: 'Batta + Salary',
};

export default function Drivers() {
  const { drivers, isLoading, createDriver, updateDriver, deleteDriver } = useDrivers();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingDriver, setEditingDriver] = useState<{ id: string; name: string; payment_mode: PaymentMode } | null>(null);
  const [name, setName] = useState('');
  const [paymentMode, setPaymentMode] = useState<PaymentMode>('BATTA_AND_SALARY');

  const resetForm = () => {
    setName('');
    setPaymentMode('BATTA_AND_SALARY');
    setEditingDriver(null);
  };

  const handleOpenDialog = (driver?: typeof editingDriver) => {
    if (driver) {
      setEditingDriver(driver);
      setName(driver.name);
      setPaymentMode(driver.payment_mode);
    } else {
      resetForm();
    }
    setIsDialogOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingDriver) {
      await updateDriver.mutateAsync({ id: editingDriver.id, name, payment_mode: paymentMode });
    } else {
      await createDriver.mutateAsync({ name, payment_mode: paymentMode });
    }
    setIsDialogOpen(false);
    resetForm();
  };

  return (
    <DashboardLayout>
      <div className="space-y-8 animate-fade-in">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-display font-bold text-foreground">Drivers</h1>
            <p className="text-muted-foreground mt-1">Manage driver profiles and payment preferences</p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={(open) => { setIsDialogOpen(open); if (!open) resetForm(); }}>
            <DialogTrigger asChild>
              <Button onClick={() => handleOpenDialog()}>
                <Plus className="h-4 w-4 mr-2" />
                Add Driver
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{editingDriver ? 'Edit Driver' : 'Add New Driver'}</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Driver Name</Label>
                  <Input
                    id="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter driver name"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="payment_mode">Payment Preference</Label>
                  <Select value={paymentMode} onValueChange={(v) => setPaymentMode(v as PaymentMode)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="BATTA_ONLY">Batta Only (All as Weekly)</SelectItem>
                      <SelectItem value="SALARY_ONLY">Salary Only (All as Monthly)</SelectItem>
                      <SelectItem value="BATTA_AND_SALARY">Batta + Salary (Split)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={createDriver.isPending || updateDriver.isPending}>
                    {editingDriver ? 'Update' : 'Create'}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>All Drivers</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-3">
                {[...Array(5)].map((_, i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            ) : drivers.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <p>No drivers found. Click "Add Driver" to create one.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Payment Mode</TableHead>
                      <TableHead className="text-right">Pending Batta</TableHead>
                      <TableHead className="text-right">Pending Salary</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {drivers.map((driver) => (
                      <TableRow key={driver.id}>
                        <TableCell className="font-medium">{driver.name}</TableCell>
                        <TableCell>
                          <Badge variant="outline">
                            {paymentModeLabels[driver.payment_mode]}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <span className="flex items-center justify-end">
                            <IndianRupee className="h-3 w-3" />
                            {driver.pending_batta.toLocaleString()}
                          </span>
                        </TableCell>
                        <TableCell className="text-right">
                          <span className="flex items-center justify-end">
                            <IndianRupee className="h-3 w-3" />
                            {driver.pending_salary.toLocaleString()}
                          </span>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-1">
                            <Button asChild variant="ghost" size="sm">
                              <Link to={`/drivers/${driver.id}`}>
                                <Eye className="h-4 w-4" />
                              </Link>
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleOpenDialog({ id: driver.id, name: driver.name, payment_mode: driver.payment_mode })}
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button variant="ghost" size="sm">
                                  <Trash2 className="h-4 w-4 text-destructive" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Delete Driver</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    Are you sure you want to delete {driver.name}? This will also delete all associated trips and settlements.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={() => deleteDriver.mutate(driver.id)}
                                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                  >
                                    Delete
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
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
