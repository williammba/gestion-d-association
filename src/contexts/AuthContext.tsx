import { createContext, useContext, useState, ReactNode } from 'react';
import { Member, AuthState } from '@/types';
import { supabase } from '@/integrations/supabase/client';
import { useAssociation } from './AssociationContext';

interface AuthContextType extends AuthState {
  login: (phone: string, pin: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  isAdminUser: () => boolean;
  updateCurrentMember: (updates: Partial<Member>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const { currentAssociation } = useAssociation();
  
  const [authState, setAuthState] = useState<AuthState>({
    isAuthenticated: false,
    currentMember: null,
    isAdmin: false,
    loginType: null,
    currentAssociation: null,
  });

  const login = async (phone: string, pin: string): Promise<{ success: boolean; error?: string }> => {
    if (!currentAssociation) {
      return { success: false, error: 'Aucune association sélectionnée' };
    }

    const cleanPhone = phone.replace(/\s/g, '');
    
    const { data: allMembers, error } = await supabase
      .from('members')
      .select('*')
      .eq('association_id', currentAssociation.id);
    
    if (error) {
      return { success: false, error: 'Erreur de connexion au serveur' };
    }

    const member = allMembers?.find(m => {
      const memberPhone = m.phone.replace(/\s/g, '');
      return memberPhone === cleanPhone || memberPhone.endsWith(cleanPhone.slice(-9));
    });

    if (!member) {
      return { success: false, error: 'Numéro de téléphone non trouvé dans cette association' };
    }

    if (member.pin !== pin) {
      return { success: false, error: 'Code PIN incorrect' };
    }

    const mappedMember = mapDbToMember(member);
    const isAdmin = member.role === 'president' || member.role === 'secretaire';

    setAuthState({
      isAuthenticated: true,
      currentMember: mappedMember,
      isAdmin,
      loginType: isAdmin ? 'admin' : 'member',
      currentAssociation,
    });

    return { success: true };
  };

  const logout = () => {
    setAuthState({
      isAuthenticated: false,
      currentMember: null,
      isAdmin: false,
      loginType: null,
      currentAssociation: null,
    });
  };

  const isAdminUser = () => {
    return authState.isAdmin;
  };

  const updateCurrentMember = (updates: Partial<Member>) => {
    if (authState.currentMember) {
      setAuthState(prev => ({
        ...prev,
        currentMember: { ...prev.currentMember!, ...updates },
      }));
    }
  };

  return (
    <AuthContext.Provider 
      value={{ 
        ...authState, 
        login, 
        logout, 
        isAdminUser,
        updateCurrentMember,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// Helper to map DB row to Member type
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
