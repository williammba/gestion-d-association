import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { NouvelleFamille, EventType } from '@/types';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';

const mapRow = (row: any): NouvelleFamille => ({
  id: row.id,
  memberId: row.member_id,
  type: row.type as EventType,
  titre: row.titre,
  description: row.description,
  date: row.date,
  montantSolidarite: row.montant_solidarite ? Number(row.montant_solidarite) : undefined,
});

export const useNouvellesFamille = () => {
  const { currentAssociation } = useAuth();
  const associationId = currentAssociation?.id;

  return useQuery({
    queryKey: ['nouvelles_famille', associationId],
    queryFn: async () => {
      let query = supabase.from('nouvelles_famille').select('*').order('date', { ascending: false });
      if (associationId) query = query.eq('association_id', associationId);
      const { data, error } = await query;
      if (error) throw error;
      return data.map(mapRow);
    },
    enabled: !!associationId,
  });
};

export const useAddNouvelleFamille = () => {
  const queryClient = useQueryClient();
  const { currentAssociation } = useAuth();

  return useMutation({
    mutationFn: async (nouvelle: Omit<NouvelleFamille, 'id'>) => {
      const { data, error } = await supabase
        .from('nouvelles_famille')
        .insert({
          member_id: nouvelle.memberId,
          type: nouvelle.type,
          titre: nouvelle.titre,
          description: nouvelle.description,
          date: nouvelle.date,
          montant_solidarite: nouvelle.montantSolidarite || null,
          association_id: currentAssociation?.id || null,
        })
        .select()
        .single();
      if (error) throw error;
      return mapRow(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['nouvelles_famille'] });
      toast.success('Nouvelle de famille ajoutée');
    },
    onError: (error: any) => toast.error('Erreur: ' + error.message),
  });
};

export const useUpdateNouvelleFamille = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<NouvelleFamille> }) => {
      const dbUpdates: any = {};
      if (updates.memberId !== undefined) dbUpdates.member_id = updates.memberId;
      if (updates.type !== undefined) dbUpdates.type = updates.type;
      if (updates.titre !== undefined) dbUpdates.titre = updates.titre;
      if (updates.description !== undefined) dbUpdates.description = updates.description;
      if (updates.date !== undefined) dbUpdates.date = updates.date;
      if (updates.montantSolidarite !== undefined) dbUpdates.montant_solidarite = updates.montantSolidarite;

      const { error } = await supabase.from('nouvelles_famille').update(dbUpdates).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['nouvelles_famille'] });
      toast.success('Nouvelle mise à jour');
    },
    onError: (error: any) => toast.error('Erreur: ' + error.message),
  });
};

export const useDeleteNouvelleFamille = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('nouvelles_famille').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['nouvelles_famille'] });
      toast.success('Nouvelle supprimée');
    },
    onError: (error: any) => toast.error('Erreur: ' + error.message),
  });
};
