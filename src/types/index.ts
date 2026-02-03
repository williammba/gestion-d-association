// Types pour l'application AJBA Tontine Management

export type MemberRole = 
  | 'president' 
  | 'vice-president' 
  | 'tresorier' 
  | 'tresorier-adjoint'
  | 'secretaire' 
  | 'secretaire-adjoint'
  | 'commissaire'
  | 'membre';

export interface Member {
  id: string;
  firstName: string;
  lastName: string;
  phone: string;
  email?: string;
  role: MemberRole;
  dateAdhesion: string;
  positionTontineHebdo: number; // Position dans le cycle (1-25)
  isActive: boolean;
  pin?: string; // Code PIN pour connexion
  soldeScolaire: number;
  soldeAnnuelle: number;
}

export type TontineType = 'hebdomadaire' | 'presence';

export interface Tontine {
  id: string;
  type: TontineType;
  name: string;
  montantCotisation: number;
  cycleActuel: number;
  totalCycles: number;
  prochainBeneficiaire: string; // Member ID
  totalCollecte: number;
  dateDebut: string;
  isActive: boolean;
}

export type BankType = 'scolaire' | 'annuelle';

export interface BankTransaction {
  id: string;
  memberId: string;
  type: 'depot' | 'retrait';
  montant: number;
  bankType: BankType;
  date: string;
  description?: string;
}

export interface BankAccount {
  type: BankType;
  soldeTotal: number;
  tauxInteret: number;
  conditionsRetrait: string;
}

export type SeanceStatus = 'planifiee' | 'terminee' | 'annulee';

export interface Seance {
  id: string;
  date: string;
  heure: string;
  lieu: string;
  presidentSeance: string; // Member ID
  secretaireSeance: string; // Member ID
  ordreJour: string[];
  status: SeanceStatus;
  presences: SeancePresence[];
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
}
