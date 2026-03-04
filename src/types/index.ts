// Types pour la plateforme GESACOM - Gestion d'Association Communautaire

export interface Association {
  id: string;
  identifier: string;
  name: string;
  description?: string;
  location?: string;
  createdBy?: string;
  createdAt: string;
  logoUrl?: string;
  primaryColor?: string;
}

export type MemberRole = 
  | 'president' 
  | 'vice-president' 
  | 'tresorier' 
  | 'secretaire' 
  | 'secretaire-adjoint'
  | 'commissaire'
  | 'commissaire-adjoint'
  | 'senseur'
  | 'vice-senseur'
  | 'membre';

export type MemberStatus = 'actif' | 'inactif' | 'demissionnaire' | 'decede';

export interface Member {
  id: string;
  associationId?: string;
  firstName: string;
  lastName: string;
  phone: string;
  email?: string;
  dateNaissance?: string;
  role: MemberRole;
  dateAdhesion: string;
  positionTontineHebdo: number;
  isActive: boolean;
  pin: string;
  soldeScolaire: number;
  soldeAnnuelle: number;
  soldeSecours: number;
  totalSanctions: number;
  location?: string;
  status?: MemberStatus;
}

export type TontineType = 'hebdomadaire' | 'presence';
export type TontineRateType = 'unique' | 'variable';

export interface Tontine {
  id: string;
  type: TontineType;
  name: string;
  montantCotisation: number;
  cycleActuel: number;
  totalCycles: number;
  prochainBeneficiaire: string;
  totalCollecte: number;
  dateDebut: string;
  isActive: boolean;
  rateType?: TontineRateType;
}

export interface TontineMember {
  id: string;
  tontineId: string;
  memberId: string;
  position: number;
  hasReceived: boolean;
}

export type BankType = 'scolaire' | 'annuelle';
export type CaisseType = 'secours' | 'sanctions';

export type TransactionType = 'depot' | 'retrait' | 'achat' | 'emprunt' | 'remboursement';

export interface BankTransaction {
  id: string;
  memberId: string;
  type: TransactionType;
  montant: number;
  bankType: BankType;
  date: string;
  description?: string;
}

export interface CaisseTransaction {
  id: string;
  memberId: string;
  type: 'entree' | 'sortie';
  montant: number;
  caisseType: CaisseType;
  date: string;
  description?: string;
}

export interface BankAccount {
  type: BankType;
  soldeTotal: number;
  tauxInteret: number;
  conditionsRetrait: string;
}

export interface CaisseAccount {
  type: CaisseType;
  soldeTotal: number;
  description: string;
}

export interface Loan {
  id: string;
  memberId: string;
  bankType: BankType;
  montantEmprunte: number;
  tauxInteret: number;
  montantARembourser: number;
  dateEmprunt: string;
  dateRemboursement: string;
  isRembourse: boolean;
}

export type DocumentType = 'statuts' | 'reglement' | 'liste_membres' | 'pv_reunion';

export interface AssociationDocument {
  id: string;
  type: DocumentType;
  titre: string;
  description?: string;
  fileUrl: string;
  fileName: string;
  uploadedAt: string;
}

export interface RecentTransaction {
  id: string;
  memberId: string;
  type: string;
  category: string;
  montant: number;
  date: string;
  description?: string;
}

export type SeanceStatus = 'planifiee' | 'terminee' | 'annulee';

export interface Seance {
  id: string;
  date: string;
  heure: string;
  lieu: string;
  presidentSeance: string;
  secretaireSeance: string;
  ordreJour: string[];
  status: SeanceStatus;
  presences: SeancePresence[];
  pvContent?: string;
}

export type PresenceStatus = 'present' | 'absent' | 'excuse';

export interface SeancePresence {
  memberId: string;
  status: PresenceStatus;
}

export type EventType = 'naissance' | 'mariage' | 'deces' | 'promotion' | 'autre';

export interface NouvelleFamille {
  id: string;
  memberId: string;
  type: EventType;
  titre: string;
  description: string;
  date: string;
  montantSolidarite?: number;
}

export interface TontinePayment {
  id: string;
  tontineId: string;
  memberId: string;
  montant: number;
  semaine: number;
  date: string;
  isPaid: boolean;
}

// Auth context
export interface AuthState {
  isAuthenticated: boolean;
  currentMember: Member | null;
  isAdmin: boolean;
  loginType: 'admin' | 'member' | null;
  currentAssociation: Association | null;
}

// Génération de PIN (commence par SA, 4-6 caractères)
export const generatePin = (): string => {
  const length = 2 + Math.floor(Math.random() * 3);
  let digits = '';
  for (let i = 0; i < length; i++) {
    digits += Math.floor(Math.random() * 10).toString();
  }
  return 'SA' + digits;
};

// Status labels
export const getStatusLabel = (status: MemberStatus): string => {
  const labels: Record<MemberStatus, string> = {
    'actif': 'Actif',
    'inactif': 'Inactif',
    'demissionnaire': 'Démissionnaire',
    'decede': 'Décédé',
  };
  return labels[status];
};

export const getStatusColor = (status: MemberStatus): string => {
  const colors: Record<MemberStatus, string> = {
    'actif': 'bg-primary/10 text-primary',
    'inactif': 'bg-muted text-muted-foreground',
    'demissionnaire': 'bg-secondary/20 text-secondary-foreground',
    'decede': 'bg-destructive/10 text-destructive',
  };
  return colors[status];
};
