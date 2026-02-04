import { createContext, useContext, useState, ReactNode } from 'react';
import { Member, AuthState } from '@/types';
import { members as initialMembers } from '@/data/mockData';

interface AuthContextType extends AuthState {
  login: (identifier: string, pin: string) => { success: boolean; error?: string };
  logout: () => void;
  isAdminUser: () => boolean;
  members: Member[];
  updateMembers: (newMembers: Member[]) => void;
  addMember: (member: Member) => void;
  regeneratePin: (memberId: string) => string;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const ADMIN_USERNAME = 'AJBA';
const ADMIN_PIN = '1234';

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [authState, setAuthState] = useState<AuthState>({
    isAuthenticated: false,
    currentMember: null,
    isAdmin: false,
    loginType: null,
  });
  
  const [members, setMembers] = useState<Member[]>(initialMembers);

  const login = (identifier: string, pin: string): { success: boolean; error?: string } => {
    // Admin login (AJBA + PIN 1234)
    if (identifier.toUpperCase() === ADMIN_USERNAME && pin === ADMIN_PIN) {
      // Trouver le président ou le secrétaire pour la session admin
      const adminMember = members.find(m => m.role === 'president' || m.role === 'secretaire');
      setAuthState({
        isAuthenticated: true,
        currentMember: adminMember || null,
        isAdmin: true,
        loginType: 'admin',
      });
      return { success: true };
    }

    // Member login (phone + PIN)
    const cleanPhone = identifier.replace(/\s/g, '');
    const member = members.find(m => {
      const memberPhone = m.phone.replace(/\s/g, '');
      return memberPhone === cleanPhone || memberPhone.endsWith(cleanPhone.slice(-9));
    });

    if (!member) {
      return { success: false, error: 'Numéro de téléphone non trouvé' };
    }

    if (member.pin !== pin) {
      return { success: false, error: 'Code PIN incorrect' };
    }

    // Check if member is admin (president or secretary)
    const isAdmin = member.role === 'president' || member.role === 'secretaire';

    setAuthState({
      isAuthenticated: true,
      currentMember: member,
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

  const updateMembers = (newMembers: Member[]) => {
    setMembers(newMembers);
  };

  const addMember = (member: Member) => {
    setMembers(prev => [...prev, member]);
  };

  const regeneratePin = (memberId: string): string => {
    const newPin = Math.floor(1000 + Math.random() * 9000).toString();
    setMembers(prev => 
      prev.map(m => m.id === memberId ? { ...m, pin: newPin } : m)
    );
    return newPin;
  };

  return (
    <AuthContext.Provider 
      value={{ 
        ...authState, 
        login, 
        logout, 
        isAdminUser, 
        members, 
        updateMembers,
        addMember,
        regeneratePin 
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
