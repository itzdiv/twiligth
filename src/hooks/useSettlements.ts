import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Settlement, SettlementItem, SettlementType, SettlementComponent } from '@/types/database';
import { useToast } from '@/hooks/use-toast';

export function useSettlements() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const settlementsQuery = useQuery({
    queryKey: ['settlements'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('settlements')
        .select(`
          *,
          driver:drivers(*)
        `)
        .order('settled_at', { ascending: false });

      if (error) throw error;
      return data as Settlement[];
    },
  });

  const settleWeekly = useMutation({
    mutationFn: async (driverId: string) => {
      // Get unsettled batta trips
      const { data: trips, error: tripsError } = await supabase
        .from('trips')
        .select('*')
        .eq('driver_id', driverId)
        .eq('batta_settled', false);

      if (tripsError) throw tripsError;
      if (!trips || trips.length === 0) throw new Error('No pending batta to settle');

      const totalAmount = trips.reduce((sum, t) => sum + Number(t.batta_amount), 0);

      // Create settlement
      const { data: settlement, error: settlementError } = await supabase
        .from('settlements')
        .insert({
          driver_id: driverId,
          settlement_type: 'WEEKLY' as SettlementType,
          amount: totalAmount,
        })
        .select()
        .single();

      if (settlementError) throw settlementError;

      // Create settlement items
      const items = trips.map((t) => ({
        settlement_id: settlement.id,
        trip_id: t.id,
        component: 'BATTA' as SettlementComponent,
        amount: Number(t.batta_amount),
      }));

      const { error: itemsError } = await supabase.from('settlement_items').insert(items);
      if (itemsError) throw itemsError;

      // Mark trips as settled
      const tripIds = trips.map((t) => t.id);
      const { error: updateError } = await supabase
        .from('trips')
        .update({ batta_settled: true })
        .in('id', tripIds);

      if (updateError) throw updateError;

      return settlement;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['settlements'] });
      queryClient.invalidateQueries({ queryKey: ['trips'] });
      queryClient.invalidateQueries({ queryKey: ['drivers'] });
      queryClient.invalidateQueries({ queryKey: ['driver'] });
      toast({ title: 'Weekly settlement completed', description: 'Batta payments have been settled.' });
    },
    onError: (error) => {
      toast({ variant: 'destructive', title: 'Settlement failed', description: error.message });
    },
  });

  const settleMonthly = useMutation({
    mutationFn: async (driverId: string) => {
      // Get unsettled salary trips
      const { data: trips, error: tripsError } = await supabase
        .from('trips')
        .select('*')
        .eq('driver_id', driverId)
        .eq('salary_settled', false);

      if (tripsError) throw tripsError;
      if (!trips || trips.length === 0) throw new Error('No pending salary to settle');

      const totalAmount = trips.reduce((sum, t) => sum + Number(t.salary_amount), 0);

      // Create settlement
      const { data: settlement, error: settlementError } = await supabase
        .from('settlements')
        .insert({
          driver_id: driverId,
          settlement_type: 'MONTHLY' as SettlementType,
          amount: totalAmount,
        })
        .select()
        .single();

      if (settlementError) throw settlementError;

      // Create settlement items
      const items = trips.map((t) => ({
        settlement_id: settlement.id,
        trip_id: t.id,
        component: 'SALARY' as SettlementComponent,
        amount: Number(t.salary_amount),
      }));

      const { error: itemsError } = await supabase.from('settlement_items').insert(items);
      if (itemsError) throw itemsError;

      // Mark trips as settled
      const tripIds = trips.map((t) => t.id);
      const { error: updateError } = await supabase
        .from('trips')
        .update({ salary_settled: true })
        .in('id', tripIds);

      if (updateError) throw updateError;

      return settlement;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['settlements'] });
      queryClient.invalidateQueries({ queryKey: ['trips'] });
      queryClient.invalidateQueries({ queryKey: ['drivers'] });
      queryClient.invalidateQueries({ queryKey: ['driver'] });
      toast({ title: 'Monthly settlement completed', description: 'Salary payments have been settled.' });
    },
    onError: (error) => {
      toast({ variant: 'destructive', title: 'Settlement failed', description: error.message });
    },
  });

  return {
    settlements: settlementsQuery.data ?? [],
    isLoading: settlementsQuery.isLoading,
    settleWeekly,
    settleMonthly,
  };
}

export function useSettlement(id: string) {
  return useQuery({
    queryKey: ['settlement', id],
    queryFn: async () => {
      const { data: settlement, error: settlementError } = await supabase
        .from('settlements')
        .select(`*, driver:drivers(*)`)
        .eq('id', id)
        .single();

      if (settlementError) throw settlementError;

      const { data: items, error: itemsError } = await supabase
        .from('settlement_items')
        .select(`*, trip:trips(*, route:routes(*))`)
        .eq('settlement_id', id);

      if (itemsError) throw itemsError;

      return { ...settlement, items: items as SettlementItem[] } as Settlement & { items: SettlementItem[] };
    },
    enabled: !!id,
  });
}
