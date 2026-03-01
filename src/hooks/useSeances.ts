import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Seance, PresenceStatus } from '@/types';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';

type SeanceStatus = 'planifiee' | 'terminee' | 'annulee';

const mapDbToSeance = (row: any, presences: any[] = []): Seance => ({
  id: row.id,
  date: row.date,
  heure: row.heure,
  lieu: row.lieu,
  presidentSeance: row.president_seance_id || '',
  secretaireSeance: row.secretaire_seance_id || '',
  ordreJour: row.ordre_jour || [],
  status: row.status as SeanceStatus,
  presences: presences.map(p => ({
    memberId: p.member_id,
    status: p.status as PresenceStatus,
  })),
  pvContent: row.pv_content || undefined,
});

export const useSeances = () => {
  const { currentAssociation } = useAuth();
  const associationId = currentAssociation?.id;

  return useQuery({
    queryKey: ['seances', associationId],
    queryFn: async () => {
      let query = supabase
        .from('seances')
        .select('*')
        .order('date', { ascending: false });
      
      if (associationId) query = query.eq('association_id', associationId);
      
      const { data: seances, error: seancesError } = await query;
      if (seancesError) throw seancesError;
      
      const { data: presences, error: presencesError } = await supabase
        .from('seance_presences')
        .select('*');
      
      if (presencesError) throw presencesError;
      
      return seances.map(seance => {
        const seancePresences = presences?.filter(p => p.seance_id === seance.id) || [];
        return mapDbToSeance(seance, seancePresences);
      });
    },
    enabled: !!associationId,
  });
};

export const useAddSeance = () => {
  const queryClient = useQueryClient();
  const { currentAssociation } = useAuth();
  
  return useMutation({
    mutationFn: async (seance: Omit<Seance, 'id' | 'presences'>) => {
      const { data, error } = await supabase
        .from('seances')
        .insert({
          date: seance.date,
          heure: seance.heure,
          lieu: seance.lieu,
          president_seance_id: seance.presidentSeance || null,
          secretaire_seance_id: seance.secretaireSeance || null,
          ordre_jour: seance.ordreJour,
          status: seance.status,
          pv_content: seance.pvContent || null,
          association_id: currentAssociation?.id || null,
        })
        .select()
        .single();
      
      if (error) throw error;
      return mapDbToSeance(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['seances'] });
      toast.success('Séance planifiée');
    },
    onError: (error: any) => {
      toast.error('Erreur: ' + error.message);
    },
  });
};

export const useUpdateSeance = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<Seance> }) => {
      const dbUpdates: any = {};
      if (updates.date !== undefined) dbUpdates.date = updates.date;
      if (updates.heure !== undefined) dbUpdates.heure = updates.heure;
      if (updates.lieu !== undefined) dbUpdates.lieu = updates.lieu;
      if (updates.presidentSeance !== undefined) dbUpdates.president_seance_id = updates.presidentSeance || null;
      if (updates.secretaireSeance !== undefined) dbUpdates.secretaire_seance_id = updates.secretaireSeance || null;
      if (updates.ordreJour !== undefined) dbUpdates.ordre_jour = updates.ordreJour;
      if (updates.status !== undefined) dbUpdates.status = updates.status;
      if (updates.pvContent !== undefined) dbUpdates.pv_content = updates.pvContent;
      
      const { data, error } = await supabase
        .from('seances')
        .update(dbUpdates)
        .eq('id', id)
        .select()
        .single();
      
      if (error) throw error;
      return mapDbToSeance(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['seances'] });
      toast.success('Séance mise à jour');
    },
    onError: (error: any) => {
      toast.error('Erreur: ' + error.message);
    },
  });
};

export const useDeleteSeance = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (id: string) => {
      await supabase.from('seance_presences').delete().eq('seance_id', id);
      const { error } = await supabase.from('seances').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['seances'] });
      toast.success('Séance supprimée');
    },
    onError: (error: any) => {
      toast.error('Erreur: ' + error.message);
    },
  });
};

export const useUpdatePresences = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ seanceId, presences }: { seanceId: string; presences: { memberId: string; status: PresenceStatus }[] }) => {
      await supabase.from('seance_presences').delete().eq('seance_id', seanceId);
      
      if (presences.length > 0) {
        const { error } = await supabase
          .from('seance_presences')
          .insert(presences.map(p => ({
            seance_id: seanceId,
            member_id: p.memberId,
            status: p.status,
          })));
        
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['seances'] });
      toast.success('Présences mises à jour');
    },
    onError: (error: any) => {
      toast.error('Erreur: ' + error.message);
    },
  });
};
