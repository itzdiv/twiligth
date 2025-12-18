import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Route } from '@/types/database';
import { useToast } from '@/hooks/use-toast';

export function useRoutes() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const routesQuery = useQuery({
    queryKey: ['routes'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('routes')
        .select('*')
        .order('origin');

      if (error) throw error;
      return data as Route[];
    },
  });

  const createRoute = useMutation({
    mutationFn: async (route: Omit<Route, 'id' | 'created_at'>) => {
      const { data, error } = await supabase
        .from('routes')
        .insert(route)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['routes'] });
      toast({ title: 'Route created successfully' });
    },
    onError: (error) => {
      toast({ variant: 'destructive', title: 'Failed to create route', description: error.message });
    },
  });

  const updateRoute = useMutation({
    mutationFn: async ({ id, ...route }: Partial<Route> & { id: string }) => {
      const { data, error } = await supabase
        .from('routes')
        .update(route)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['routes'] });
      toast({ title: 'Route updated successfully' });
    },
    onError: (error) => {
      toast({ variant: 'destructive', title: 'Failed to update route', description: error.message });
    },
  });

  const deleteRoute = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('routes').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['routes'] });
      toast({ title: 'Route deleted successfully' });
    },
    onError: (error) => {
      toast({ variant: 'destructive', title: 'Failed to delete route', description: error.message });
    },
  });

  return {
    routes: routesQuery.data ?? [],
    isLoading: routesQuery.isLoading,
    createRoute,
    updateRoute,
    deleteRoute,
  };
}
