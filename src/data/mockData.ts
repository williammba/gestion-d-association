import { 
  Member, 
  Tontine, 
  BankTransaction, 
  BankAccount, 
  Seance, 
  NouvelleFamille,
  TontinePayment,
  CaisseTransaction,
  CaisseAccount
} from '@/types';

// 25 membres de l'association AJBA
export const members: Member[] = [
  {
    id: '1',
    firstName: 'Jean-Paul',
    lastName: 'Nkouandou',
    phone: '+237 690 123 456',
    email: 'jp.nkouandou@email.cm',
    role: 'president',
    dateAdhesion: '2018-01-15',
    positionTontineHebdo: 1,
    isActive: true,
    pin: '1234',
    soldeScolaire: 150000,
    soldeAnnuelle: 250000,
  },
  {
    id: '2',
    firstName: 'Marie-Claire',
    lastName: 'Fotso',
    phone: '+237 691 234 567',
    email: 'mc.fotso@email.cm',
    role: 'vice-president',
    dateAdhesion: '2018-02-20',
    positionTontineHebdo: 2,
    isActive: true,
    pin: '2345',
    soldeScolaire: 120000,
    soldeAnnuelle: 180000,
  },
  {
    id: '3',
    firstName: 'Pierre',
    lastName: 'Tagne',
    phone: '+237 692 345 678',
    role: 'tresorier',
    dateAdhesion: '2018-01-15',
    positionTontineHebdo: 3,
    isActive: true,
    pin: '3456',
    soldeScolaire: 200000,
    soldeAnnuelle: 300000,
  },
  {
    id: '4',
    firstName: 'Angèle',
    lastName: 'Njoya',
    phone: '+237 693 456 789',
    role: 'tresorier',
    dateAdhesion: '2018-03-10',
    positionTontineHebdo: 4,
    isActive: true,
    pin: '4567',
    soldeScolaire: 80000,
    soldeAnnuelle: 120000,
  },
  {
    id: '5',
    firstName: 'Emmanuel',
    lastName: 'Kamga',
    phone: '+237 694 567 890',
    email: 'e.kamga@email.cm',
    role: 'secretaire',
    dateAdhesion: '2018-04-05',
    positionTontineHebdo: 5,
    isActive: true,
    pin: '5678',
    soldeScolaire: 95000,
    soldeAnnuelle: 145000,
  },
  {
    id: '6',
    firstName: 'Françoise',
    lastName: 'Mbouda',
    phone: '+237 695 678 901',
    role: 'secretaire-adjoint',
    dateAdhesion: '2018-05-12',
    positionTontineHebdo: 6,
    isActive: true,
    pin: '6789',
    soldeScolaire: 70000,
    soldeAnnuelle: 110000,
  },
  {
    id: '7',
    firstName: 'Bernard',
    lastName: 'Tchouamo',
    phone: '+237 696 789 012',
    role: 'commissaire',
    dateAdhesion: '2018-06-20',
    positionTontineHebdo: 7,
    isActive: true,
    pin: '7890',
    soldeScolaire: 85000,
    soldeAnnuelle: 130000,
  },
  {
    id: '8',
    firstName: 'Sylvie',
    lastName: 'Nguemfo',
    phone: '+237 697 890 123',
    role: 'commissaire',
    dateAdhesion: '2018-07-15',
    positionTontineHebdo: 8,
    isActive: true,
    pin: '8901',
    soldeScolaire: 60000,
    soldeAnnuelle: 100000,
  },
  {
    id: '9',
    firstName: 'Alain',
    lastName: 'Djoumessi',
    phone: '+237 698 901 234',
    role: 'membre',
    dateAdhesion: '2019-01-10',
    positionTontineHebdo: 9,
    isActive: true,
    pin: '9012',
    soldeScolaire: 45000,
    soldeAnnuelle: 75000,
  },
  {
    id: '10',
    firstName: 'Béatrice',
    lastName: 'Talom',
    phone: '+237 699 012 345',
    role: 'membre',
    dateAdhesion: '2019-02-22',
    positionTontineHebdo: 10,
    isActive: true,
    pin: '1023',
    soldeScolaire: 55000,
    soldeAnnuelle: 90000,
  },
  {
    id: '11',
    firstName: 'Christian',
    lastName: 'Mbarga',
    phone: '+237 670 123 456',
    role: 'membre',
    dateAdhesion: '2019-03-18',
    positionTontineHebdo: 11,
    isActive: true,
    pin: '1134',
    soldeScolaire: 40000,
    soldeAnnuelle: 65000,
  },
  {
    id: '12',
    firstName: 'Dorothée',
    lastName: 'Nganou',
    phone: '+237 671 234 567',
    role: 'membre',
    dateAdhesion: '2019-04-25',
    positionTontineHebdo: 12,
    isActive: true,
    pin: '1245',
    soldeScolaire: 35000,
    soldeAnnuelle: 55000,
  },
  {
    id: '13',
    firstName: 'Étienne',
    lastName: 'Kouam',
    phone: '+237 672 345 678',
    role: 'membre',
    dateAdhesion: '2019-05-30',
    positionTontineHebdo: 13,
    isActive: true,
    pin: '1356',
    soldeScolaire: 50000,
    soldeAnnuelle: 80000,
  },
  {
    id: '14',
    firstName: 'Fabienne',
    lastName: 'Tchinda',
    phone: '+237 673 456 789',
    role: 'membre',
    dateAdhesion: '2019-06-15',
    positionTontineHebdo: 14,
    isActive: true,
    pin: '1467',
    soldeScolaire: 42000,
    soldeAnnuelle: 68000,
  },
  {
    id: '15',
    firstName: 'Gaston',
    lastName: 'Nkeng',
    phone: '+237 674 567 890',
    role: 'membre',
    dateAdhesion: '2019-07-20',
    positionTontineHebdo: 15,
    isActive: true,
    pin: '1578',
    soldeScolaire: 38000,
    soldeAnnuelle: 62000,
  },
  {
    id: '16',
    firstName: 'Hélène',
    lastName: 'Simo',
    phone: '+237 675 678 901',
    role: 'membre',
    dateAdhesion: '2019-08-12',
    positionTontineHebdo: 16,
    isActive: true,
    pin: '1689',
    soldeScolaire: 48000,
    soldeAnnuelle: 72000,
  },
  {
    id: '17',
    firstName: 'Isaac',
    lastName: 'Ngassa',
    phone: '+237 676 789 012',
    role: 'membre',
    dateAdhesion: '2019-09-05',
    positionTontineHebdo: 17,
    isActive: true,
    pin: '1790',
    soldeScolaire: 32000,
    soldeAnnuelle: 52000,
  },
  {
    id: '18',
    firstName: 'Jeanne',
    lastName: 'Tsafack',
    phone: '+237 677 890 123',
    role: 'membre',
    dateAdhesion: '2019-10-18',
    positionTontineHebdo: 18,
    isActive: true,
    pin: '1801',
    soldeScolaire: 44000,
    soldeAnnuelle: 70000,
  },
  {
    id: '19',
    firstName: 'Kevin',
    lastName: 'Moffo',
    phone: '+237 678 901 234',
    role: 'membre',
    dateAdhesion: '2019-11-22',
    positionTontineHebdo: 19,
    isActive: true,
    pin: '1912',
    soldeScolaire: 36000,
    soldeAnnuelle: 58000,
  },
  {
    id: '20',
    firstName: 'Laure',
    lastName: 'Djomo',
    phone: '+237 679 012 345',
    role: 'membre',
    dateAdhesion: '2019-12-10',
    positionTontineHebdo: 20,
    isActive: true,
    pin: '2023',
    soldeScolaire: 52000,
    soldeAnnuelle: 85000,
  },
  {
    id: '21',
    firstName: 'Martin',
    lastName: 'Nono',
    phone: '+237 680 123 456',
    role: 'membre',
    dateAdhesion: '2020-01-15',
    positionTontineHebdo: 21,
    isActive: true,
    pin: '2134',
    soldeScolaire: 28000,
    soldeAnnuelle: 45000,
  },
  {
    id: '22',
    firstName: 'Nicole',
    lastName: 'Kengne',
    phone: '+237 681 234 567',
    role: 'membre',
    dateAdhesion: '2020-02-20',
    positionTontineHebdo: 22,
    isActive: true,
    pin: '2245',
    soldeScolaire: 58000,
    soldeAnnuelle: 92000,
  },
  {
    id: '23',
    firstName: 'Olivier',
    lastName: 'Feudjio',
    phone: '+237 682 345 678',
    role: 'membre',
    dateAdhesion: '2020-03-25',
    positionTontineHebdo: 23,
    isActive: true,
    pin: '2356',
    soldeScolaire: 41000,
    soldeAnnuelle: 66000,
  },
  {
    id: '24',
    firstName: 'Pauline',
    lastName: 'Nzefa',
    phone: '+237 683 456 789',
    role: 'membre',
    dateAdhesion: '2020-04-30',
    positionTontineHebdo: 24,
    isActive: true,
    pin: '2467',
    soldeScolaire: 33000,
    soldeAnnuelle: 54000,
  },
  {
    id: '25',
    firstName: 'Roland',
    lastName: 'Tchatchoua',
    phone: '+237 684 567 890',
    role: 'membre',
    dateAdhesion: '2020-05-15',
    positionTontineHebdo: 25,
    isActive: true,
    pin: '2578',
    soldeScolaire: 47000,
    soldeAnnuelle: 76000,
  },
];

// Tontines actives
export const tontines: Tontine[] = [
  {
    id: 't1',
    type: 'hebdomadaire',
    name: 'Tontine Hebdomadaire AJBA',
    montantCotisation: 10000,
    cycleActuel: 8,
    totalCycles: 25,
    prochainBeneficiaire: '9',
    totalCollecte: 2000000,
    dateDebut: '2025-09-01',
    isActive: true,
  },
  {
    id: 't2',
    type: 'presence',
    name: 'Tontine de Présence',
    montantCotisation: 2000,
    cycleActuel: 15,
    totalCycles: 25,
    prochainBeneficiaire: '7',
    totalCollecte: 750000,
    dateDebut: '2025-09-01',
    isActive: true,
  },
];

// Transactions bancaires récentes
export const bankTransactions: BankTransaction[] = [
  { id: 'bt1', memberId: '1', type: 'depot', montant: 50000, bankType: 'scolaire', date: '2026-01-28', description: 'Épargne mensuelle' },
  { id: 'bt2', memberId: '3', type: 'depot', montant: 100000, bankType: 'annuelle', date: '2026-01-27', description: 'Cotisation annuelle' },
  { id: 'bt3', memberId: '5', type: 'retrait', montant: 30000, bankType: 'scolaire', date: '2026-01-25', description: 'Frais de scolarité' },
  { id: 'bt4', memberId: '2', type: 'depot', montant: 75000, bankType: 'scolaire', date: '2026-01-24', description: 'Épargne' },
  { id: 'bt5', memberId: '8', type: 'depot', montant: 40000, bankType: 'annuelle', date: '2026-01-23', description: 'Cotisation' },
  { id: 'bt6', memberId: '12', type: 'retrait', montant: 25000, bankType: 'annuelle', date: '2026-01-22', description: 'Retrait partiel' },
  { id: 'bt7', memberId: '4', type: 'depot', montant: 60000, bankType: 'scolaire', date: '2026-01-20', description: 'Épargne enfants' },
  { id: 'bt8', memberId: '15', type: 'depot', montant: 35000, bankType: 'annuelle', date: '2026-01-18', description: 'Cotisation' },
];

// Comptes bancaires
export const bankAccounts: BankAccount[] = [
  {
    type: 'scolaire',
    soldeTotal: 1850000,
    tauxInteret: 5,
    conditionsRetrait: 'Retrait autorisé en période de rentrée scolaire (août-octobre) ou en cas d\'urgence justifiée.',
  },
  {
    type: 'annuelle',
    soldeTotal: 2450000,
    tauxInteret: 3,
    conditionsRetrait: 'Retrait autorisé en fin d\'année ou après 12 mois minimum d\'épargne.',
  },
];

// Séances
export const seances: Seance[] = [
  {
    id: 's1',
    date: '2026-02-08',
    heure: '15:00',
    lieu: 'Salle communautaire de Ngaoundéré',
    presidentSeance: '1',
    secretaireSeance: '5',
    ordreJour: [
      'Lecture et adoption du PV précédent',
      'Rapport financier du trésorier',
      'Distribution de la tontine hebdomadaire',
      'Examen des demandes d\'aide sociale',
      'Questions diverses',
    ],
    status: 'planifiee',
    presences: [],
  },
  {
    id: 's2',
    date: '2026-02-01',
    heure: '15:00',
    lieu: 'Salle communautaire de Ngaoundéré',
    presidentSeance: '2',
    secretaireSeance: '6',
    ordreJour: [
      'Lecture et adoption du PV précédent',
      'Rapport financier',
      'Distribution tontine',
      'Divers',
    ],
    status: 'terminee',
    presences: members.map(m => ({
      memberId: m.id,
      status: Math.random() > 0.15 ? 'present' : Math.random() > 0.5 ? 'excuse' : 'absent',
    })),
  },
  {
    id: 's3',
    date: '2026-01-25',
    heure: '15:00',
    lieu: 'Domicile du Président',
    presidentSeance: '1',
    secretaireSeance: '5',
    ordreJour: [
      'Bilan annuel 2025',
      'Élections du bureau',
      'Programme 2026',
    ],
    status: 'terminee',
    presences: members.map(m => ({
      memberId: m.id,
      status: Math.random() > 0.1 ? 'present' : 'excuse',
    })),
  },
];

// Nouvelles de famille
export const nouvellesFamille: NouvelleFamille[] = [
  {
    id: 'nf1',
    memberId: '10',
    type: 'naissance',
    titre: 'Naissance d\'un garçon',
    description: 'Béatrice Talom et son époux ont la joie d\'annoncer la naissance de leur fils Éric.',
    date: '2026-01-20',
    montantSolidarite: 25000,
  },
  {
    id: 'nf2',
    memberId: '14',
    type: 'mariage',
    titre: 'Célébration de mariage',
    description: 'Fabienne Tchinda a célébré son mariage traditionnel à Bafoussam.',
    date: '2026-01-15',
    montantSolidarite: 50000,
  },
  {
    id: 'nf3',
    memberId: '21',
    type: 'deces',
    titre: 'Décès du père',
    description: 'Martin Nono a perdu son père. Les obsèques auront lieu le 10 février.',
    date: '2026-01-28',
    montantSolidarite: 100000,
  },
  {
    id: 'nf4',
    memberId: '5',
    type: 'promotion',
    titre: 'Promotion professionnelle',
    description: 'Emmanuel Kamga a été promu Directeur Régional de son entreprise.',
    date: '2026-01-10',
  },
  {
    id: 'nf5',
    memberId: '16',
    type: 'naissance',
    titre: 'Naissance de jumelles',
    description: 'Hélène Simo a donné naissance à des jumelles en bonne santé.',
    date: '2026-01-05',
    montantSolidarite: 35000,
  },
];

// Paiements de tontine
export const tontinePayments: TontinePayment[] = [
  { id: 'tp1', tontineId: 't1', memberId: '1', montant: 15000, semaine: 8, date: '2026-02-01', isPaid: true },
  { id: 'tp2', tontineId: 't1', memberId: '2', montant: 12000, semaine: 8, date: '2026-02-01', isPaid: true },
  { id: 'tp3', tontineId: 't1', memberId: '3', montant: 20000, semaine: 8, date: '2026-02-01', isPaid: true },
  { id: 'tp4', tontineId: 't1', memberId: '4', montant: 10000, semaine: 8, date: '2026-02-01', isPaid: true },
  { id: 'tp5', tontineId: 't1', memberId: '5', montant: 18000, semaine: 8, date: '2026-02-01', isPaid: false },
];

// Transactions récentes pour la page d'accueil
export interface RecentTransaction {
  id: string;
  memberId: string;
  type: string;
  category: string;
  montant: number;
  date: string;
  description?: string;
}

export const recentTransactions: RecentTransaction[] = [
  {
    id: 'rt1',
    memberId: '1',
    type: 'cotisation',
    category: 'Tontine Hebdo',
    montant: 10000,
    date: '2026-01-26',
    description: 'Tontine hebdomadaire - Semaine 4',
  },
  {
    id: 'rt2',
    memberId: '2',
    type: 'cotisation',
    category: 'Tontine Hebdo',
    montant: 10000,
    date: '2026-01-26',
    description: 'Tontine hebdomadaire - Semaine 4',
  },
  {
    id: 'rt3',
    memberId: '3',
    type: 'depot',
    category: 'Banque Scolaire',
    montant: 5000,
    date: '2026-01-26',
    description: 'Dépôt banque scolaire',
  },
  {
    id: 'rt4',
    memberId: '7',
    type: 'beneficiaire',
    category: 'Tontine Hebdo',
    montant: -250000,
    date: '2026-01-26',
    description: 'Bénéficiaire tontine hebdo - Semaine 4',
  },
  {
    id: 'rt5',
    memberId: '4',
    type: 'cotisation',
    category: 'Tontine Présence',
    montant: 2000,
    date: '2026-01-26',
    description: 'Tontine de présence',
  },
];

// Comptes de caisse
export const caisseAccounts: CaisseAccount[] = [
  {
    type: 'secours',
    soldeTotal: 450000,
    description: 'Caisse destinée aux aides en cas de difficultés (maladie, décès, situations urgentes). Les demandes sont examinées par le bureau.',
  },
  {
    type: 'sanctions',
    soldeTotal: 125000,
    description: 'Caisse alimentée par les pénalités (retards, absences non excusées, non-respect du règlement). Utilisée pour les activités communes.',
  },
];

// Transactions caisse
export const caisseTransactions: CaisseTransaction[] = [
  { id: 'ct1', memberId: '21', type: 'sortie', montant: 100000, caisseType: 'secours', date: '2026-01-28', description: 'Aide obsèques père de Martin' },
  { id: 'ct2', memberId: '10', type: 'sortie', montant: 25000, caisseType: 'secours', date: '2026-01-20', description: 'Aide naissance' },
  { id: 'ct3', memberId: '9', type: 'entree', montant: 5000, caisseType: 'sanctions', date: '2026-01-25', description: 'Retard séance' },
  { id: 'ct4', memberId: '17', type: 'entree', montant: 10000, caisseType: 'sanctions', date: '2026-01-18', description: 'Absence non excusée' },
  { id: 'ct5', memberId: '0', type: 'entree', montant: 200000, caisseType: 'secours', date: '2026-01-01', description: 'Cotisation annuelle membres' },
];

// Helpers
export const getMemberById = (id: string): Member | undefined => 
  members.find(m => m.id === id);

export const getMemberFullName = (member: Member): string => 
  `${member.firstName} ${member.lastName}`;

export const getRoleLabel = (role: Member['role']): string => {
  const labels: Record<Member['role'], string> = {
    'president': 'Président',
    'vice-president': 'Vice-Président',
    'tresorier': 'Trésorier',
    'secretaire': 'Secrétaire',
    'secretaire-adjoint': 'Secrétaire Adjoint',
    'commissaire': 'Commissaire',
    'commissaire-adjoint': 'Commissaire Adjoint',
    'senseur': 'Senseur',
    'vice-senseur': 'Vice-Senseur',
    'membre': 'Membre',
  };
  return labels[role];
};

export const formatCurrency = (amount: number): string => 
  new Intl.NumberFormat('fr-FR').format(amount) + ' FCFA';

export const formatDate = (dateString: string): string => 
  new Date(dateString).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

export const formatDateShort = (dateString: string): string => 
  new Date(dateString).toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });

export const getEventTypeLabel = (type: NouvelleFamille['type']): string => {
  const labels: Record<NouvelleFamille['type'], string> = {
    'naissance': 'Naissance',
    'mariage': 'Mariage',
    'deces': 'Décès',
    'promotion': 'Promotion',
    'autre': 'Autre',
  };
  return labels[type];
};
