import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { BankTransaction, CaisseTransaction, BankType, CaisseType, TransactionType } from '@/types';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';

// Bank Transactions
const mapDbToBankTransaction = (row: any): BankTransaction => ({
  id: row.id,
  memberId: row.member_id,
  type: row.type as TransactionType,
  montant: Number(row.montant),
  bankType: row.bank_type as BankType,
  date: row.date,
  description: row.description || undefined,
});

export const useBankTransactions = (bankType?: BankType) => {
  const { currentAssociation } = useAuth();
  const associationId = currentAssociation?.id;

  return useQuery({
    queryKey: ['bank_transactions', bankType, associationId],
    queryFn: async () => {
      let query = supabase
        .from('bank_transactions')
        .select('*')
        .order('date', { ascending: false });
      
      if (bankType) query = query.eq('bank_type', bankType);
      if (associationId) query = query.eq('association_id', associationId);
      
      const { data, error } = await query;
      if (error) throw error;
      return data.map(mapDbToBankTransaction);
    },
    enabled: !!associationId,
  });
};

export const useMemberBankTransactions = (memberId: string) => {
  return useQuery({
    queryKey: ['bank_transactions', 'member', memberId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('bank_transactions')
        .select('*')
        .eq('member_id', memberId)
        .order('date', { ascending: false });
      
      if (error) throw error;
      return data.map(mapDbToBankTransaction);
    },
    enabled: !!memberId,
  });
};

export const useAddBankTransaction = () => {
  const queryClient = useQueryClient();
  const { currentAssociation } = useAuth();
  
  return useMutation({
    mutationFn: async (transaction: Omit<BankTransaction, 'id'>) => {
      const { data, error } = await supabase
        .from('bank_transactions')
        .insert({
          member_id: transaction.memberId,
          type: transaction.type,
          montant: transaction.montant,
          bank_type: transaction.bankType,
          date: transaction.date,
          description: transaction.description || null,
          association_id: currentAssociation?.id || null,
        })
        .select()
        .single();
      
      if (error) throw error;
      
      // Update member balance
      const balanceField = transaction.bankType === 'scolaire' ? 'solde_scolaire' : 'solde_annuelle';
      const { data: memberData } = await supabase
        .from('members')
        .select(balanceField)
        .eq('id', transaction.memberId)
        .single();
      
      if (memberData) {
        const currentBalance = Number(memberData[balanceField]) || 0;
        const newBalance = transaction.type === 'depot' 
          ? currentBalance + transaction.montant 
          : currentBalance - transaction.montant;
        
        await supabase
          .from('members')
          .update({ [balanceField]: newBalance })
          .eq('id', transaction.memberId);
      }
      
      // Update bank account total
      const { data: accountData } = await supabase
        .from('bank_accounts')
        .select('solde_total')
        .eq('type', transaction.bankType)
        .eq('association_id', currentAssociation?.id || '')
        .single();
      
      if (accountData) {
        const currentTotal = Number(accountData.solde_total) || 0;
        const newTotal = transaction.type === 'depot' 
          ? currentTotal + transaction.montant 
          : currentTotal - transaction.montant;
        
        await supabase
          .from('bank_accounts')
          .update({ solde_total: newTotal })
          .eq('type', transaction.bankType)
          .eq('association_id', currentAssociation?.id || '');
      }
      
      return mapDbToBankTransaction(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bank_transactions'] });
      queryClient.invalidateQueries({ queryKey: ['bank_accounts'] });
      queryClient.invalidateQueries({ queryKey: ['members'] });
      toast.success('Transaction enregistrée');
    },
    onError: (error: any) => {
      toast.error('Erreur: ' + error.message);
    },
  });
};

export const useUpdateBankTransaction = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<BankTransaction> }) => {
      const dbUpdates: any = {};
      if (updates.memberId !== undefined) dbUpdates.member_id = updates.memberId;
      if (updates.type !== undefined) dbUpdates.type = updates.type;
      if (updates.montant !== undefined) dbUpdates.montant = updates.montant;
      if (updates.bankType !== undefined) dbUpdates.bank_type = updates.bankType;
      if (updates.date !== undefined) dbUpdates.date = updates.date;
      if (updates.description !== undefined) dbUpdates.description = updates.description;
      
      const { data, error } = await supabase
        .from('bank_transactions')
        .update(dbUpdates)
        .eq('id', id)
        .select()
        .single();
      
      if (error) throw error;
      return mapDbToBankTransaction(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bank_transactions'] });
      queryClient.invalidateQueries({ queryKey: ['bank_accounts'] });
      queryClient.invalidateQueries({ queryKey: ['members'] });
      toast.success('Transaction mise à jour');
    },
    onError: (error: any) => {
      toast.error('Erreur: ' + error.message);
    },
  });
};

export const useDeleteBankTransaction = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('bank_transactions')
        .delete()
        .eq('id', id);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bank_transactions'] });
      queryClient.invalidateQueries({ queryKey: ['bank_accounts'] });
      toast.success('Transaction supprimée');
    },
    onError: (error: any) => {
      toast.error('Erreur: ' + error.message);
    },
  });
};

// Bank Accounts
export const useBankAccounts = () => {
  const { currentAssociation } = useAuth();
  const associationId = currentAssociation?.id;

  return useQuery({
    queryKey: ['bank_accounts', associationId],
    queryFn: async () => {
      let query = supabase.from('bank_accounts').select('*');
      if (associationId) query = query.eq('association_id', associationId);
      
      const { data, error } = await query;
      if (error) throw error;
      return data.map(row => ({
        id: row.id,
        type: row.type as BankType,
        soldeTotal: Number(row.solde_total),
        tauxInteret: Number(row.taux_interet),
        conditionsRetrait: row.conditions_retrait || '',
      }));
    },
    enabled: !!associationId,
  });
};

// Caisse Transactions
const mapDbToCaisseTransaction = (row: any): CaisseTransaction => ({
  id: row.id,
  memberId: row.member_id,
  type: row.type as 'entree' | 'sortie',
  montant: Number(row.montant),
  caisseType: row.caisse_type as CaisseType,
  date: row.date,
  description: row.description || undefined,
});

export const useCaisseTransactions = (caisseType?: CaisseType) => {
  const { currentAssociation } = useAuth();
  const associationId = currentAssociation?.id;

  return useQuery({
    queryKey: ['caisse_transactions', caisseType, associationId],
    queryFn: async () => {
      let query = supabase
        .from('caisse_transactions')
        .select('*')
        .order('date', { ascending: false });
      
      if (caisseType) query = query.eq('caisse_type', caisseType);
      if (associationId) query = query.eq('association_id', associationId);
      
      const { data, error } = await query;
      if (error) throw error;
      return data.map(mapDbToCaisseTransaction);
    },
    enabled: !!associationId,
  });
};

export const useAddCaisseTransaction = () => {
  const queryClient = useQueryClient();
  const { currentAssociation } = useAuth();
  
  return useMutation({
    mutationFn: async (transaction: Omit<CaisseTransaction, 'id'>) => {
      const { data, error } = await supabase
        .from('caisse_transactions')
        .insert({
          member_id: transaction.memberId,
          type: transaction.type,
          montant: transaction.montant,
          caisse_type: transaction.caisseType,
          date: transaction.date,
          description: transaction.description || null,
          association_id: currentAssociation?.id || null,
        })
        .select()
        .single();
      
      if (error) throw error;
      
      if (transaction.caisseType === 'secours' && transaction.memberId) {
        const { data: memberData } = await supabase
          .from('members')
          .select('solde_secours')
          .eq('id', transaction.memberId)
          .single();
        
        if (memberData) {
          const currentBalance = Number(memberData.solde_secours) || 0;
          const newBalance = transaction.type === 'entree' 
            ? currentBalance + transaction.montant 
            : currentBalance - transaction.montant;
          
          await supabase
            .from('members')
            .update({ solde_secours: newBalance })
            .eq('id', transaction.memberId);
        }
      }
      
      if (transaction.caisseType === 'sanctions' && transaction.memberId) {
        const { data: memberData } = await supabase
          .from('members')
          .select('total_sanctions')
          .eq('id', transaction.memberId)
          .single();
        
        if (memberData) {
          const currentTotal = Number(memberData.total_sanctions) || 0;
          const newTotal = transaction.type === 'entree' 
            ? currentTotal + transaction.montant 
            : currentTotal;
          
          await supabase
            .from('members')
            .update({ total_sanctions: newTotal })
            .eq('id', transaction.memberId);
        }
      }
      
      const { data: accountData } = await supabase
        .from('caisse_accounts')
        .select('solde_total')
        .eq('type', transaction.caisseType)
        .eq('association_id', currentAssociation?.id || '')
        .single();
      
      if (accountData) {
        const currentTotal = Number(accountData.solde_total) || 0;
        const newTotal = transaction.type === 'entree' 
          ? currentTotal + transaction.montant 
          : currentTotal - transaction.montant;
        
        await supabase
          .from('caisse_accounts')
          .update({ solde_total: newTotal })
          .eq('type', transaction.caisseType)
          .eq('association_id', currentAssociation?.id || '');
      }
      
      return mapDbToCaisseTransaction(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['caisse_transactions'] });
      queryClient.invalidateQueries({ queryKey: ['caisse_accounts'] });
      queryClient.invalidateQueries({ queryKey: ['members'] });
      toast.success('Transaction enregistrée');
    },
    onError: (error: any) => {
      toast.error('Erreur: ' + error.message);
    },
  });
};

export const useCaisseAccounts = () => {
  const { currentAssociation } = useAuth();
  const associationId = currentAssociation?.id;

  return useQuery({
    queryKey: ['caisse_accounts', associationId],
    queryFn: async () => {
      let query = supabase.from('caisse_accounts').select('*');
      if (associationId) query = query.eq('association_id', associationId);
      
      const { data, error } = await query;
      if (error) throw error;
      return data.map(row => ({
        id: row.id,
        type: row.type as CaisseType,
        soldeTotal: Number(row.solde_total),
        description: row.description || '',
      }));
    },
    enabled: !!associationId,
  });
};
