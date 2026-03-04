import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Member, MemberStatus } from '@/types';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';

// Map database columns to Member type
const mapDbToMember = (row: any): Member => ({
  id: row.id,
  associationId: row.association_id || undefined,
  firstName: row.first_name,
  lastName: row.last_name,
  phone: row.phone,
  email: row.email || undefined,
  role: row.role,
  dateAdhesion: row.date_adhesion,
  dateNaissance: row.date_naissance || undefined,
  positionTontineHebdo: row.position_tontine_hebdo || 0,
  isActive: row.is_active,
  pin: row.pin,
  soldeScolaire: Number(row.solde_scolaire) || 0,
  soldeAnnuelle: Number(row.solde_annuelle) || 0,
  soldeSecours: Number(row.solde_secours) || 0,
  totalSanctions: Number(row.total_sanctions) || 0,
  location: row.location || undefined,
  status: row.status || 'actif',
});

// Map Member type to database columns
const mapMemberToDb = (member: Partial<Member>) => ({
  first_name: member.firstName,
  last_name: member.lastName,
  phone: member.phone,
  email: member.email || null,
  role: member.role,
  date_adhesion: member.dateAdhesion,
  date_naissance: member.dateNaissance || null,
  position_tontine_hebdo: member.positionTontineHebdo,
  is_active: member.isActive,
  pin: member.pin,
  solde_scolaire: member.soldeScolaire,
  solde_annuelle: member.soldeAnnuelle,
  solde_secours: member.soldeSecours,
  total_sanctions: member.totalSanctions,
  association_id: member.associationId || null,
  location: member.location || null,
  status: member.status || 'actif',
});

export const useMembers = () => {
  const { currentAssociation } = useAuth();
  const associationId = currentAssociation?.id;

  return useQuery({
    queryKey: ['members', associationId],
    queryFn: async () => {
      let query = supabase
        .from('members')
        .select('*')
        .order('first_name');
      
      if (associationId) {
        query = query.eq('association_id', associationId);
      }
      
      const { data, error } = await query;
      if (error) throw error;
      return data.map(mapDbToMember);
    },
    enabled: !!associationId,
  });
};

export const useMember = (id: string) => {
  return useQuery({
    queryKey: ['members', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('members')
        .select('*')
        .eq('id', id)
        .maybeSingle();
      
      if (error) throw error;
      return data ? mapDbToMember(data) : null;
    },
    enabled: !!id,
  });
};

export const useAddMember = () => {
  const queryClient = useQueryClient();
  const { currentAssociation } = useAuth();
  
  return useMutation({
    mutationFn: async (member: Omit<Member, 'id'>) => {
      const dbData = mapMemberToDb({
        ...member,
        associationId: currentAssociation?.id,
      });
      
      const { data, error } = await supabase
        .from('members')
        .insert(dbData)
        .select()
        .single();
      
      if (error) throw error;
      return mapDbToMember(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['members'] });
      toast.success('Membre ajouté avec succès');
    },
    onError: (error: any) => {
      toast.error('Erreur lors de l\'ajout du membre: ' + error.message);
    },
  });
};

export const useUpdateMember = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<Member> }) => {
      const dbUpdates: any = {};
      if (updates.firstName !== undefined) dbUpdates.first_name = updates.firstName;
      if (updates.lastName !== undefined) dbUpdates.last_name = updates.lastName;
      if (updates.phone !== undefined) dbUpdates.phone = updates.phone;
      if (updates.email !== undefined) dbUpdates.email = updates.email || null;
      if (updates.role !== undefined) dbUpdates.role = updates.role;
      if (updates.dateAdhesion !== undefined) dbUpdates.date_adhesion = updates.dateAdhesion;
      if (updates.dateNaissance !== undefined) dbUpdates.date_naissance = updates.dateNaissance || null;
      if (updates.positionTontineHebdo !== undefined) dbUpdates.position_tontine_hebdo = updates.positionTontineHebdo;
      if (updates.isActive !== undefined) dbUpdates.is_active = updates.isActive;
      if (updates.pin !== undefined) dbUpdates.pin = updates.pin;
      if (updates.soldeScolaire !== undefined) dbUpdates.solde_scolaire = updates.soldeScolaire;
      if (updates.soldeAnnuelle !== undefined) dbUpdates.solde_annuelle = updates.soldeAnnuelle;
      if (updates.soldeSecours !== undefined) dbUpdates.solde_secours = updates.soldeSecours;
      if (updates.totalSanctions !== undefined) dbUpdates.total_sanctions = updates.totalSanctions;
      if (updates.location !== undefined) dbUpdates.location = updates.location || null;
      if (updates.status !== undefined) dbUpdates.status = updates.status;
      
      const { data, error } = await supabase
        .from('members')
        .update(dbUpdates)
        .eq('id', id)
        .select()
        .single();
      
      if (error) throw error;
      return mapDbToMember(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['members'] });
      toast.success('Membre mis à jour avec succès');
    },
    onError: (error: any) => {
      toast.error('Erreur lors de la mise à jour: ' + error.message);
    },
  });
};

export const useUpdateMemberStatus = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: MemberStatus }) => {
      const isActive = status === 'actif';
      const { data, error } = await supabase
        .from('members')
        .update({ status, is_active: isActive } as any)
        .eq('id', id)
        .select()
        .single();
      
      if (error) throw error;
      return mapDbToMember(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['members'] });
      toast.success('Statut du membre mis à jour');
    },
    onError: (error: any) => {
      toast.error('Erreur: ' + error.message);
    },
  });
};

export const useDeleteMember = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('members')
        .delete()
        .eq('id', id);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['members'] });
      toast.success('Membre supprimé avec succès');
    },
    onError: (error: any) => {
      toast.error('Erreur lors de la suppression: ' + error.message);
    },
  });
};

export const useRegeneratePin = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (id: string) => {
      const length = 2 + Math.floor(Math.random() * 3);
      let digits = '';
      for (let i = 0; i < length; i++) {
        digits += Math.floor(Math.random() * 10).toString();
      }
      const newPin = 'SA' + digits;
      
      const { data, error } = await supabase
        .from('members')
        .update({ pin: newPin })
        .eq('id', id)
        .select()
        .single();
      
      if (error) throw error;
      return { member: mapDbToMember(data), newPin };
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['members'] });
      toast.success(`Nouveau PIN généré: ${data.newPin}`);
    },
    onError: (error: any) => {
      toast.error('Erreur lors de la génération du PIN: ' + error.message);
    },
  });
};
