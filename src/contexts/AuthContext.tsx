import { createContext, useContext, useState, ReactNode } from 'react';
import { Member, AuthState } from '@/types';
import { supabase } from '@/integrations/supabase/client';

interface AuthContextType extends AuthState {
  login: (identifier: string, pin: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  isAdminUser: () => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const ADMIN_USERNAME = 'AJBA';

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [authState, setAuthState] = useState<AuthState>({
    isAuthenticated: false,
    currentMember: null,
    isAdmin: false,
    loginType: null,
  });

  const login = async (identifier: string, pin: string): Promise<{ success: boolean; error?: string }> => {
    // Admin login (AJBA + configurable PIN from app_settings)
    if (identifier.toUpperCase() === ADMIN_USERNAME) {
      // Fetch admin PIN from app_settings
      const { data: setting } = await supabase
        .from('app_settings')
        .select('value')
        .eq('key', 'admin_pin')
        .maybeSingle();
      
      const adminPin = setting?.value || '1234';
      
      if (pin !== adminPin) {
        return { success: false, error: 'Code PIN administrateur incorrect' };
      }

      // Find the president or secretary for admin session
      const { data: adminMembers } = await supabase
        .from('members')
        .select('*')
        .in('role', ['president', 'secretaire'])
        .limit(1);
      
      const adminMember = adminMembers?.[0];
      const mappedMember = adminMember ? mapDbToMember(adminMember) : null;

      setAuthState({
        isAuthenticated: true,
        currentMember: mappedMember,
        isAdmin: true,
        loginType: 'admin',
      });
      return { success: true };
    }

    // Member login (phone + PIN) - query Supabase
    const cleanPhone = identifier.replace(/\s/g, '');
    
    const { data: allMembers, error } = await supabase
      .from('members')
      .select('*');
    
    if (error) {
      return { success: false, error: 'Erreur de connexion au serveur' };
    }

    const member = allMembers?.find(m => {
      const memberPhone = m.phone.replace(/\s/g, '');
      return memberPhone === cleanPhone || memberPhone.endsWith(cleanPhone.slice(-9));
    });

    if (!member) {
      return { success: false, error: 'Numéro de téléphone non trouvé' };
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
      loginType: 'member',
    });

    return { success: true };
  };

  const logout = () => {
    setAuthState({
      isAuthenticated: false,
      currentMember: null,
      isAdmin: false,
      loginType: null,
    });
  };

  const isAdminUser = () => {
    return authState.isAdmin;
  };

  return (
    <AuthContext.Provider 
      value={{ 
        ...authState, 
        login, 
        logout, 
        isAdminUser, 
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
});
