import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Driver, DriverWithPending, PaymentMode } from '@/types/database';
import { useToast } from '@/hooks/use-toast';

export function useDrivers() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const driversQuery = useQuery({
    queryKey: ['drivers'],
    queryFn: async () => {
      const { data: drivers, error } = await supabase
        .from('drivers')
        .select('*')
        .order('name');

      if (error) throw error;

      // Fetch pending amounts for each driver
      const driversWithPending: DriverWithPending[] = await Promise.all(
        (drivers as Driver[]).map(async (driver) => {
          const { data: trips } = await supabase
            .from('trips')
            .select('batta_amount, salary_amount, batta_settled, salary_settled')
            .eq('driver_id', driver.id);

          const pending_batta = trips?.reduce((sum, t) => 
            sum + (t.batta_settled ? 0 : Number(t.batta_amount)), 0) ?? 0;
          const pending_salary = trips?.reduce((sum, t) => 
            sum + (t.salary_settled ? 0 : Number(t.salary_amount)), 0) ?? 0;
          const total_trips = trips?.length ?? 0;

          return { ...driver, pending_batta, pending_salary, total_trips };
        })
      );

      return driversWithPending;
    },
  });

  const createDriver = useMutation({
    mutationFn: async ({ name, payment_mode }: { name: string; payment_mode: PaymentMode }) => {
      const { data, error } = await supabase
        .from('drivers')
        .insert({ name, payment_mode })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['drivers'] });
      toast({ title: 'Driver created successfully' });
    },
    onError: (error) => {
      toast({ variant: 'destructive', title: 'Failed to create driver', description: error.message });
    },
  });

  const updateDriver = useMutation({
    mutationFn: async ({ id, name, payment_mode }: { id: string; name: string; payment_mode: PaymentMode }) => {
      const { data, error } = await supabase
        .from('drivers')
        .update({ name, payment_mode })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['drivers'] });
      toast({ title: 'Driver updated successfully' });
    },
    onError: (error) => {
      toast({ variant: 'destructive', title: 'Failed to update driver', description: error.message });
    },
  });

  const deleteDriver = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('drivers').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['drivers'] });
      toast({ title: 'Driver deleted successfully' });
    },
    onError: (error) => {
      toast({ variant: 'destructive', title: 'Failed to delete driver', description: error.message });
    },
  });

  return {
    drivers: driversQuery.data ?? [],
    isLoading: driversQuery.isLoading,
    createDriver,
    updateDriver,
    deleteDriver,
  };
}

export function useDriver(id: string) {
  return useQuery({
    queryKey: ['driver', id],
    queryFn: async () => {
      const { data: driver, error } = await supabase
        .from('drivers')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;

      const { data: trips } = await supabase
        .from('trips')
        .select('batta_amount, salary_amount, batta_settled, salary_settled')
        .eq('driver_id', id);

      const pending_batta = trips?.reduce((sum, t) => 
        sum + (t.batta_settled ? 0 : Number(t.batta_amount)), 0) ?? 0;
      const pending_salary = trips?.reduce((sum, t) => 
        sum + (t.salary_settled ? 0 : Number(t.salary_amount)), 0) ?? 0;
      const total_trips = trips?.length ?? 0;

      return { ...driver, pending_batta, pending_salary, total_trips } as DriverWithPending;
    },
    enabled: !!id,
  });
}
