import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { TontineMember } from '@/types';
import { toast } from 'sonner';

const mapDbToTontineMember = (row: any): TontineMember => ({
  id: row.id,
  tontineId: row.tontine_id,
  memberId: row.member_id,
  position: row.position,
  hasReceived: row.has_received,
});

export const useTontineMembers = (tontineId: string) => {
  return useQuery({
    queryKey: ['tontine_members', tontineId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('tontine_members')
        .select('*')
        .eq('tontine_id', tontineId)
        .order('position');
      
      if (error) throw error;
      return data.map(mapDbToTontineMember);
    },
    enabled: !!tontineId,
  });
};

export const useAddTontineMembers = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ tontineId, memberIds }: { tontineId: string; memberIds: string[] }) => {
      // Get current max position
      const { data: existing } = await supabase
        .from('tontine_members')
        .select('position')
        .eq('tontine_id', tontineId)
        .order('position', { ascending: false })
        .limit(1);
      
      let startPosition = (existing?.[0]?.position || 0) + 1;
      
      const rows = memberIds.map((memberId, idx) => ({
        tontine_id: tontineId,
        member_id: memberId,
        position: startPosition + idx,
        has_received: false,
      }));
      
      const { error } = await supabase
        .from('tontine_members')
        .insert(rows);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tontine_members'] });
      toast.success('Membres ajoutés à la tontine');
    },
    onError: (error: any) => {
      toast.error('Erreur: ' + error.message);
    },
  });
};

export const useRemoveTontineMember = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('tontine_members')
        .delete()
        .eq('id', id);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tontine_members'] });
      toast.success('Membre retiré de la tontine');
    },
    onError: (error: any) => {
      toast.error('Erreur: ' + error.message);
    },
  });
};

export const useShuffleTontinePositions = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (tontineId: string) => {
      const { data: members, error: fetchError } = await supabase
        .from('tontine_members')
        .select('*')
        .eq('tontine_id', tontineId);
      
      if (fetchError) throw fetchError;
      if (!members || members.length === 0) return;
      
      // Fisher-Yates shuffle
      const shuffled = [...members];
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }
      
      // Update positions
      for (let i = 0; i < shuffled.length; i++) {
        await supabase
          .from('tontine_members')
          .update({ position: i + 1 })
          .eq('id', shuffled[i].id);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tontine_members'] });
      toast.success('Tirage au sort effectué ! Positions mises à jour');
    },
    onError: (error: any) => {
      toast.error('Erreur lors du tirage: ' + error.message);
    },
  });
};

export const useUpdateTontineMemberPosition = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, position }: { id: string; position: number }) => {
      const { error } = await supabase
        .from('tontine_members')
        .update({ position })
        .eq('id', id);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tontine_members'] });
    },
  });
};
