import { createContext, useContext, useState, ReactNode } from 'react';
import { Association } from '@/types';
import { supabase } from '@/integrations/supabase/client';

interface AssociationContextType {
  currentAssociation: Association | null;
  setCurrentAssociation: (association: Association | null) => void;
  findAssociation: (identifier: string) => Promise<Association | null>;
  createAssociation: (data: {
    identifier: string;
    name: string;
    description?: string;
    location?: string;
  }) => Promise<{ association: Association | null; error?: string }>;
}

const AssociationContext = createContext<AssociationContextType | undefined>(undefined);

const mapDbToAssociation = (row: any): Association => ({
  id: row.id,
  identifier: row.identifier,
  name: row.name,
  description: row.description || undefined,
  location: row.location || undefined,
  createdBy: row.created_by || undefined,
  createdAt: row.created_at,
  logoUrl: row.logo_url || undefined,
  primaryColor: row.primary_color || undefined,
});

export const AssociationProvider = ({ children }: { children: ReactNode }) => {
  const [currentAssociation, setCurrentAssociation] = useState<Association | null>(null);

  const findAssociation = async (identifier: string): Promise<Association | null> => {
    const { data, error } = await supabase
      .from('associations')
      .select('*')
      .eq('identifier', identifier.toUpperCase())
      .maybeSingle();
    
    if (error || !data) return null;
    return mapDbToAssociation(data);
  };

  const createAssociation = async (data: {
    identifier: string;
    name: string;
    description?: string;
    location?: string;
  }) => {
    // Check if identifier already exists
    const existing = await findAssociation(data.identifier);
    if (existing) {
      return { association: null, error: 'Cet identifiant est déjà utilisé' };
    }

    const { data: newAssoc, error } = await supabase
      .from('associations')
      .insert({
        identifier: data.identifier.toUpperCase(),
        name: data.name,
        description: data.description || null,
        location: data.location || null,
      })
      .select()
      .single();
    
    if (error) {
      return { association: null, error: error.message };
    }

    const association = mapDbToAssociation(newAssoc);

    // Create default app_settings for this association
    await supabase.from('app_settings').insert([
      { key: 'admin_pin', value: 'SA1234', association_id: association.id },
    ]);

    // Create default bank accounts
    await supabase.from('bank_accounts').insert([
      { type: 'scolaire', solde_total: 0, taux_interet: 5, conditions_retrait: 'Retrait autorisé en période de rentrée scolaire ou en cas d\'urgence justifiée.', association_id: association.id },
      { type: 'annuelle', solde_total: 0, taux_interet: 3, conditions_retrait: 'Retrait autorisé en fin d\'année ou après 12 mois minimum d\'épargne.', association_id: association.id },
    ]);

    // Create default caisse accounts
    await supabase.from('caisse_accounts').insert([
      { type: 'secours', solde_total: 0, description: 'Caisse de secours pour les membres', association_id: association.id },
      { type: 'sanctions', solde_total: 0, description: 'Caisse des sanctions et amendes', association_id: association.id },
    ]);

    return { association };
  };

  return (
    <AssociationContext.Provider value={{
      currentAssociation,
      setCurrentAssociation,
      findAssociation,
      createAssociation,
    }}>
      {children}
    </AssociationContext.Provider>
  );
};

export const useAssociation = () => {
  const context = useContext(AssociationContext);
  if (context === undefined) {
    throw new Error('useAssociation must be used within an AssociationProvider');
  }
  return context;
};
