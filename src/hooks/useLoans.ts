import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Loan, BankType } from '@/types';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';

const mapDbToLoan = (row: any): Loan => ({
  id: row.id,
  memberId: row.member_id,
  bankType: row.bank_type as BankType,
  montantEmprunte: Number(row.montant_emprunte),
  tauxInteret: Number(row.taux_interet),
  montantARembourser: Number(row.montant_a_rembourser),
  dateEmprunt: row.date_emprunt,
  dateRemboursement: row.date_remboursement,
  isRembourse: row.is_rembourse,
});

export const useLoans = (bankType?: BankType) => {
  const { currentAssociation } = useAuth();
  const associationId = currentAssociation?.id;

  return useQuery({
    queryKey: ['loans', bankType, associationId],
    queryFn: async () => {
      let query = supabase
        .from('loans')
        .select('*')
        .order('date_emprunt', { ascending: false });
      
      if (bankType) query = query.eq('bank_type', bankType);
      if (associationId) query = query.eq('association_id', associationId);
      
      const { data, error } = await query;
      if (error) throw error;
      return data.map(mapDbToLoan);
    },
    enabled: !!associationId,
  });
};

export const useMemberLoans = (memberId: string) => {
  return useQuery({
    queryKey: ['loans', 'member', memberId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('loans')
        .select('*')
        .eq('member_id', memberId)
        .order('date_emprunt', { ascending: false });
      
      if (error) throw error;
      return data.map(mapDbToLoan);
    },
    enabled: !!memberId,
  });
};

export const useAddLoan = () => {
  const queryClient = useQueryClient();
  const { currentAssociation } = useAuth();
  
  return useMutation({
    mutationFn: async (loan: Omit<Loan, 'id'>) => {
      const { data, error } = await supabase
        .from('loans')
        .insert({
          member_id: loan.memberId,
          bank_type: loan.bankType,
          montant_emprunte: loan.montantEmprunte,
          taux_interet: loan.tauxInteret,
          montant_a_rembourser: loan.montantARembourser,
          date_emprunt: loan.dateEmprunt,
          date_remboursement: loan.dateRemboursement,
          is_rembourse: loan.isRembourse,
          association_id: currentAssociation?.id || null,
        })
        .select()
        .single();
      
      if (error) throw error;
      
      await supabase
        .from('bank_transactions')
        .insert({
          member_id: loan.memberId,
          type: 'emprunt',
          montant: loan.montantEmprunte,
          bank_type: loan.bankType,
          date: loan.dateEmprunt,
          description: `Emprunt - Remboursement prévu le ${new Date(loan.dateRemboursement).toLocaleDateString('fr-FR')}`,
          association_id: currentAssociation?.id || null,
        });
      
      return mapDbToLoan(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['loans'] });
      queryClient.invalidateQueries({ queryKey: ['bank_transactions'] });
      toast.success('Emprunt enregistré');
    },
    onError: (error: any) => {
      toast.error('Erreur: ' + error.message);
    },
  });
};

export const useRepayLoan = () => {
  const queryClient = useQueryClient();
  const { currentAssociation } = useAuth();
  
  return useMutation({
    mutationFn: async (id: string) => {
      const { data: loan, error: fetchError } = await supabase
        .from('loans')
        .select('*')
        .eq('id', id)
        .single();
      
      if (fetchError) throw fetchError;
      
      const { data, error } = await supabase
        .from('loans')
        .update({ is_rembourse: true })
        .eq('id', id)
        .select()
        .single();
      
      if (error) throw error;
      
      await supabase
        .from('bank_transactions')
        .insert({
          member_id: loan.member_id,
          type: 'remboursement',
          montant: loan.montant_a_rembourser,
          bank_type: loan.bank_type,
          date: new Date().toISOString().split('T')[0],
          description: 'Remboursement d\'emprunt',
          association_id: currentAssociation?.id || null,
        });
      
      return mapDbToLoan(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['loans'] });
      queryClient.invalidateQueries({ queryKey: ['bank_transactions'] });
      toast.success('Emprunt remboursé');
    },
    onError: (error: any) => {
      toast.error('Erreur: ' + error.message);
    },
  });
};

export const useDeleteLoan = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('loans')
        .delete()
        .eq('id', id);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['loans'] });
      toast.success('Emprunt supprimé');
    },
    onError: (error: any) => {
      toast.error('Erreur: ' + error.message);
    },
  });
};
