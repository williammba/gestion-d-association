import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export interface TontinePaymentDb {
  id: string;
  tontineId: string;
  memberId: string;
  montant: number;
  semaine: number;
  date: string;
  isPaid: boolean;
}

const mapRow = (row: any): TontinePaymentDb => ({
  id: row.id,
  tontineId: row.tontine_id,
  memberId: row.member_id,
  montant: Number(row.montant),
  semaine: row.semaine,
  date: row.date,
  isPaid: row.is_paid,
});

export const useTontinePayments = (tontineId: string, semaine?: number) => {
  return useQuery({
    queryKey: ['tontine_payments', tontineId, semaine],
    queryFn: async () => {
      let query = supabase
        .from('tontine_payments')
        .select('*')
        .eq('tontine_id', tontineId)
        .order('date', { ascending: false });
      if (semaine !== undefined) query = query.eq('semaine', semaine);
      const { data, error } = await query;
      if (error) throw error;
      return data.map(mapRow);
    },
    enabled: !!tontineId,
  });
};

export const useAddTontinePayment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payment: Omit<TontinePaymentDb, 'id'>) => {
      const { data, error } = await supabase
        .from('tontine_payments')
        .insert({
          tontine_id: payment.tontineId,
          member_id: payment.memberId,
          montant: payment.montant,
          semaine: payment.semaine,
          date: payment.date,
          is_paid: payment.isPaid,
        })
        .select()
        .single();
      if (error) throw error;
      return mapRow(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tontine_payments'] });
      toast.success('Cotisation enregistrée');
    },
    onError: (error: any) => toast.error('Erreur: ' + error.message),
  });
};

export const useUpdateTontinePayment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<TontinePaymentDb> }) => {
      const dbUpdates: any = {};
      if (updates.montant !== undefined) dbUpdates.montant = updates.montant;
      if (updates.isPaid !== undefined) dbUpdates.is_paid = updates.isPaid;
      const { error } = await supabase.from('tontine_payments').update(dbUpdates).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tontine_payments'] });
      toast.success('Cotisation mise à jour');
    },
    onError: (error: any) => toast.error('Erreur: ' + error.message),
  });
};

export const useDeleteTontinePayment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('tontine_payments').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tontine_payments'] });
      toast.success('Cotisation supprimée');
    },
    onError: (error: any) => toast.error('Erreur: ' + error.message),
  });
};
