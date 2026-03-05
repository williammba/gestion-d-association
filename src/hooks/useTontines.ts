import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';

export interface TontineDb {
  id: string;
  name: string;
  type: string;
  rateType: string;
  montantCotisation: number;
  cycleActuel: number;
  totalCycles: number;
  totalCollecte: number;
  dateDebut: string;
  dateFin?: string;
  isActive: boolean;
  prochainBeneficiaireId?: string;
  prochainBeneficiaireDate?: string;
  associationId?: string;
}

const mapRow = (row: any): TontineDb => ({
  id: row.id,
  name: row.name,
  type: row.type,
  rateType: row.rate_type,
  montantCotisation: Number(row.montant_cotisation),
  cycleActuel: row.cycle_actuel,
  totalCycles: row.total_cycles,
  totalCollecte: Number(row.total_collecte),
  dateDebut: row.date_debut,
  dateFin: row.date_fin || undefined,
  isActive: row.is_active,
  prochainBeneficiaireId: row.prochain_beneficiaire_id || undefined,
  prochainBeneficiaireDate: row.prochain_beneficiaire_date || undefined,
  associationId: row.association_id || undefined,
});

export const useTontines = () => {
  const { currentAssociation } = useAuth();
  const associationId = currentAssociation?.id;

  return useQuery({
    queryKey: ['tontines', associationId],
    queryFn: async () => {
      let query = supabase.from('tontines').select('*').order('created_at', { ascending: false });
      if (associationId) query = query.eq('association_id', associationId);
      const { data, error } = await query;
      if (error) throw error;
      return data.map(mapRow);
    },
    enabled: !!associationId,
  });
};

export const useCreateTontine = () => {
  const queryClient = useQueryClient();
  const { currentAssociation } = useAuth();

  return useMutation({
    mutationFn: async (tontine: {
      name: string;
      type: string;
      rateType: string;
      montantCotisation: number;
      totalCycles: number;
      dateDebut: string;
      dateFin?: string;
    }) => {
      const { data, error } = await supabase
        .from('tontines')
        .insert({
          name: tontine.name,
          type: tontine.type,
          rate_type: tontine.rateType,
          montant_cotisation: tontine.montantCotisation,
          total_cycles: tontine.totalCycles,
          date_debut: tontine.dateDebut,
          date_fin: tontine.dateFin || null,
          association_id: currentAssociation?.id || null,
        } as any)
        .select()
        .single();
      if (error) throw error;
      return mapRow(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tontines'] });
      toast.success('Tontine créée avec succès');
    },
    onError: (error: any) => toast.error('Erreur: ' + error.message),
  });
};

export const useUpdateTontine = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: any }) => {
      const dbUpdates: any = {};
      if (updates.name !== undefined) dbUpdates.name = updates.name;
      if (updates.dateFin !== undefined) dbUpdates.date_fin = updates.dateFin;
      if (updates.prochainBeneficiaireId !== undefined) dbUpdates.prochain_beneficiaire_id = updates.prochainBeneficiaireId || null;
      if (updates.prochainBeneficiaireDate !== undefined) dbUpdates.prochain_beneficiaire_date = updates.prochainBeneficiaireDate || null;
      if (updates.cycleActuel !== undefined) dbUpdates.cycle_actuel = updates.cycleActuel;
      if (updates.totalCollecte !== undefined) dbUpdates.total_collecte = updates.totalCollecte;
      if (updates.isActive !== undefined) dbUpdates.is_active = updates.isActive;
      if (updates.montantCotisation !== undefined) dbUpdates.montant_cotisation = updates.montantCotisation;

      const { data, error } = await supabase
        .from('tontines')
        .update(dbUpdates)
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return mapRow(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tontines'] });
      toast.success('Tontine mise à jour');
    },
    onError: (error: any) => toast.error('Erreur: ' + error.message),
  });
};

export const useDeleteTontine = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      // Delete tontine members and payments first
      await supabase.from('tontine_payments').delete().eq('tontine_id', id);
      await supabase.from('tontine_members').delete().eq('tontine_id', id);
      const { error } = await supabase.from('tontines').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tontines'] });
      toast.success('Tontine supprimée');
    },
    onError: (error: any) => toast.error('Erreur: ' + error.message),
  });
};
