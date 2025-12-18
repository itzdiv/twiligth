import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Trip, Driver, Route, PaymentMode } from '@/types/database';
import { useToast } from '@/hooks/use-toast';

interface TripInput {
  driver_id: string;
  route_id: string;
  vehicle_number: string;
  trip_date: string;
  trip_count: number;
}

export function calculatePaymentAmounts(
  paymentMode: PaymentMode,
  batta_per_trip: number,
  salary_per_trip: number,
  trip_count: number
) {
  const total = batta_per_trip + salary_per_trip;

  switch (paymentMode) {
    case 'BATTA_ONLY':
      return { batta_amount: total * trip_count, salary_amount: 0 };
    case 'SALARY_ONLY':
      return { batta_amount: 0, salary_amount: total * trip_count };
    case 'BATTA_AND_SALARY':
    default:
      return { batta_amount: batta_per_trip * trip_count, salary_amount: salary_per_trip * trip_count };
  }
}

export function useTrips(driverId?: string) {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const tripsQuery = useQuery({
    queryKey: ['trips', driverId],
    queryFn: async () => {
      let query = supabase
        .from('trips')
        .select(`
          *,
          driver:drivers(*),
          route:routes(*)
        `)
        .order('trip_date', { ascending: false });

      if (driverId) {
        query = query.eq('driver_id', driverId);
      }

      const { data, error } = await query;
      if (error) throw error;
      return data as Trip[];
    },
  });

  const createTrip = useMutation({
    mutationFn: async (input: TripInput) => {
      // Fetch driver and route to calculate amounts
      const [{ data: driver }, { data: route }] = await Promise.all([
        supabase.from('drivers').select('*').eq('id', input.driver_id).single(),
        supabase.from('routes').select('*').eq('id', input.route_id).single(),
      ]);

      if (!driver || !route) throw new Error('Driver or route not found');

      const { batta_amount, salary_amount } = calculatePaymentAmounts(
        (driver as Driver).payment_mode,
        Number((route as Route).batta_per_trip),
        Number((route as Route).salary_per_trip),
        input.trip_count
      );

      const { data, error } = await supabase
        .from('trips')
        .insert({ ...input, batta_amount, salary_amount })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trips'] });
      queryClient.invalidateQueries({ queryKey: ['drivers'] });
      toast({ title: 'Trip recorded successfully' });
    },
    onError: (error) => {
      toast({ variant: 'destructive', title: 'Failed to record trip', description: error.message });
    },
  });

  const deleteTrip = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('trips').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trips'] });
      queryClient.invalidateQueries({ queryKey: ['drivers'] });
      toast({ title: 'Trip deleted successfully' });
    },
    onError: (error) => {
      toast({ variant: 'destructive', title: 'Failed to delete trip', description: error.message });
    },
  });

  return {
    trips: tripsQuery.data ?? [],
    isLoading: tripsQuery.isLoading,
    createTrip,
    deleteTrip,
  };
}
