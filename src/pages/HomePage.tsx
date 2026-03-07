import { useState, useEffect } from 'react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { useMembers } from '@/hooks/useMembers';
import { useBankAccounts, useBankTransactions } from '@/hooks/useTransactions';
import { useSeances } from '@/hooks/useSeances';
import { useNouvellesFamille } from '@/hooks/useNouvellesFamille';
import { useTontines } from '@/hooks/useTontines';
import { useAppSetting, useUpdateAppSetting } from '@/hooks/useAppSettings';
import { 
  formatCurrency, 
  formatDate,
  getRoleLabel,
} from '@/data/mockData';
import { MemberAvatar } from '@/components/MemberAvatar';
import { 
  Users, 
  Calendar, 
  Wallet, 
  MapPin,
  TrendingUp,
  Clock,
  FileText,
  UserCheck,
  ChevronRight,
  Heart,
  Baby,
  Award,
  Landmark,
  GraduationCap,
  CircleDollarSign,
  Lock,
  BookOpen,
  Settings,
  Plus,
  X,
  Edit2
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { MemberRole } from '@/types';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog';
import { Checkbox } from '@/components/ui/checkbox';

const ROLE_ORDER: MemberRole[] = [
  'president', 'vice-president', 'tresorier', 'secretaire', 'secretaire-adjoint',
  'commissaire', 'commissaire-adjoint', 'senseur', 'vice-senseur',
];

const ALL_QUICK_ACCESS = [
  { id: 'membres', icon: Users, label: 'Membres', path: 'membres', color: 'bg-primary/10 text-primary' },
  { id: 'tontines', icon: Wallet, label: 'Tontines', path: 'tontines', color: 'bg-secondary/20 text-secondary-foreground' },
  { id: 'banques', icon: Landmark, label: 'Banques', path: 'banques', color: 'bg-blue-100 text-blue-600' },
  { id: 'seances', icon: Calendar, label: 'Séances', path: 'seances', color: 'bg-purple-100 text-purple-600' },
  { id: 'famille', icon: Heart, label: 'Famille', path: 'nouvelles-famille', color: 'bg-pink-100 text-pink-600' },
  { id: 'documents', icon: FileText, label: 'Documents', path: 'documents', color: 'bg-orange-100 text-orange-600' },
  { id: 'parametres', icon: Settings, label: 'Paramètres', path: 'parametres', color: 'bg-gray-100 text-gray-600', adminOnly: true },
  { id: 'profil', icon: BookOpen, label: 'Profil', path: 'profil', color: 'bg-teal-100 text-teal-600' },
];

const DEFAULT_QUICK_ACCESS_IDS = ['membres', 'tontines', 'banques', 'seances', 'famille', 'documents', 'parametres', 'profil'];

const HomePage = () => {
  const navigate = useNavigate();
  const { isAdmin, currentMember, currentAssociation } = useAuth();
  const { data: members = [] } = useMembers();
  const { data: bankAccounts = [] } = useBankAccounts();
  const { data: bankTransactions = [] } = useBankTransactions();
  const { data: seances = [] } = useSeances();
  const { data: nouvellesFamilleData = [] } = useNouvellesFamille();
  const { data: tontines = [] } = useTontines();
  const { data: savedQuickAccess } = useAppSetting('quick_access_items');
  const updateSetting = useUpdateAppSetting();
  
  const [showEditQuickAccess, setShowEditQuickAccess] = useState(false);
  const [selectedItems, setSelectedItems] = useState<string[]>(DEFAULT_QUICK_ACCESS_IDS);

  useEffect(() => {
    if (savedQuickAccess) {
      try {
        setSelectedItems(JSON.parse(savedQuickAccess));
      } catch { /* use default */ }
    }
  }, [savedQuickAccess]);

  const totalMembers = members.length;
  const activeMembers = members.filter(m => m.isActive).length;
  const prochaineSeance = seances.find(s => s.status === 'planifiee');
  
  const totalCaisse = bankAccounts.reduce((acc, b) => acc + b.soldeTotal, 0);
  const banqueScolaire = bankAccounts.find(b => b.type === 'scolaire');

  const bureauMembers = members
    .filter(m => ROLE_ORDER.includes(m.role as MemberRole))
    .sort((a, b) => {
      const ia = ROLE_ORDER.indexOf(a.role as MemberRole);
      const ib = ROLE_ORDER.indexOf(b.role as MemberRole);
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    });

  const recentTransactions = bankTransactions.slice(0, 5);
  const tontinesWithBeneficiaire = tontines.filter(t => t.prochainBeneficiaireId && t.isActive);

  const getTransactionIcon = (bankType: string) => {
    if (bankType === 'scolaire') return { icon: GraduationCap, color: 'bg-blue-100 text-blue-600' };
    return { icon: Landmark, color: 'bg-green-100 text-green-600' };
  };

  const getNouvelleIcon = (type: string) => {
    switch (type) {
      case 'naissance': return { icon: Baby, color: 'text-primary', bgColor: 'bg-primary/10', borderColor: 'border-l-primary' };
      case 'mariage': return { icon: Heart, color: 'text-pink-500', bgColor: 'bg-pink-100', borderColor: 'border-l-pink-500' };
      case 'deces': return { icon: Users, color: 'text-gray-600', bgColor: 'bg-gray-200', borderColor: 'border-l-gray-600' };
      case 'promotion': return { icon: Award, color: 'text-yellow-600', bgColor: 'bg-yellow-100', borderColor: 'border-l-yellow-500' };
      default: return { icon: FileText, color: 'text-muted-foreground', bgColor: 'bg-muted', borderColor: 'border-l-muted-foreground' };
    }
  };

  const getDateParts = (dateString: string) => {
    const date = new Date(dateString);
    const day = date.getDate();
    const month = date.toLocaleDateString('fr-FR', { month: 'short' }).toUpperCase().replace('.', '');
    return { day, month };
  };

  const canViewAmount = (memberId: string) => {
    return isAdmin || memberId === currentMember?.id;
  };

  const quickAccessItems = ALL_QUICK_ACCESS.filter(item => {
    if (item.adminOnly && !isAdmin) return false;
    return selectedItems.includes(item.id);
  });

  const handleSaveQuickAccess = () => {
    updateSetting.mutate({ key: 'quick_access_items', value: JSON.stringify(selectedItems) });
    setShowEditQuickAccess(false);
  };

  const toggleItem = (id: string) => {
    setSelectedItems(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };

  const logoUrl = currentAssociation?.logoUrl;

  return (
    <div className="min-h-screen pb-20 bg-background">
      {/* Header with green background */}
      <div className="bg-primary">
        <div className="px-4 pt-4 pb-2">
          <h1 className="text-lg font-bold text-primary-foreground">
            {currentAssociation?.name || 'GESACOM'}
          </h1>
        </div>
        
        <div className="px-4 pt-6 pb-10 sm:pt-8 sm:pb-12 text-center">
          <div className="h-20 w-20 sm:h-24 sm:w-24 rounded-full bg-primary-foreground/20 flex items-center justify-center mx-auto mb-4 overflow-hidden">
            {logoUrl ? (
              <img src={logoUrl} alt="Logo" className="h-full w-full object-cover rounded-full" />
            ) : (
              <Users className="h-10 w-10 sm:h-12 sm:w-12 text-primary-foreground" />
            )}
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-primary-foreground mb-1">
            {currentAssociation?.name || 'Association'}
          </h2>
          {currentAssociation?.description && (
            <p className="text-primary-foreground/80 text-xs sm:text-sm mb-4 max-w-md mx-auto">
              {currentAssociation.description}
            </p>
          )}
          {currentAssociation?.location && (
            <Badge className="bg-primary-foreground/20 text-primary-foreground border-0 px-4 py-1.5">
              <MapPin className="h-3 w-3 mr-1" />
              {currentAssociation.location}
            </Badge>
          )}
        </div>
      </div>

      {/* Quick Access Grid */}
      <div className="px-4 -mt-6">
        <Card className="shadow-md">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-foreground">Accès rapide</h3>
              {isAdmin && (
                <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={() => setShowEditQuickAccess(true)}>
                  <Edit2 className="h-3.5 w-3.5" />
                </Button>
              )}
            </div>
            <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2 sm:gap-3">
              {quickAccessItems.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <button
                    key={idx}
                    onClick={() => navigate(item.path)}
                    className="flex flex-col items-center gap-1 sm:gap-1.5 p-2 rounded-lg hover:bg-muted transition-colors"
                  >
                    <div className={`h-9 w-9 sm:h-10 sm:w-10 rounded-xl ${item.color} flex items-center justify-center`}>
                      <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
                    </div>
                    <span className="text-[10px] sm:text-xs font-medium text-foreground">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Bureau Exécutif - right after quick access */}
      {bureauMembers.length > 0 && (
        <div className="px-4 mt-4">
          <section>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <UserCheck className="h-5 w-5 text-primary" />
                <h2 className="text-sm sm:text-base font-semibold text-foreground">Bureau Exécutif</h2>
              </div>
              <button 
                onClick={() => navigate('membres')}
                className="text-xs sm:text-sm text-primary font-medium flex items-center gap-1"
              >
                Tous <ChevronRight className="h-4 w-4" />
              </button>
            </div>
            
            <Card className="bg-card">
              <CardContent className="p-3 sm:p-4">
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-2 sm:gap-3">
                  {bureauMembers.map(member => (
                    <div key={member.id} className="text-center">
                      <MemberAvatar member={member} size="lg" className="mx-auto mb-1" />
                      <p className="text-[10px] sm:text-xs font-medium text-foreground truncate">
                        {member.firstName}
                      </p>
                      <p className="text-[10px] text-muted-foreground truncate">
                        {member.lastName}
                      </p>
                      <Badge 
                        className="text-[7px] sm:text-[8px] px-1 py-0 mt-0.5"
                        variant={member.role === 'president' ? 'default' : 'secondary'}
                      >
                        {getRoleLabel(member.role)}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </section>
        </div>
      )}

      {/* Stats Cards */}
      <div className="px-4 mt-4">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <Card className="bg-card shadow-sm">
            <CardContent className="p-3 text-center">
              <div className="h-9 w-9 sm:h-10 sm:w-10 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-2">
                <Users className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
              </div>
              <p className="text-[10px] sm:text-xs text-muted-foreground">Membres</p>
              <p className="text-lg sm:text-xl font-bold text-primary">{totalMembers}</p>
              <p className="text-[10px] text-muted-foreground">{activeMembers} actifs</p>
            </CardContent>
          </Card>

          <Card className="bg-card shadow-sm">
            <CardContent className="p-3 text-center">
              <div className="h-9 w-9 sm:h-10 sm:w-10 rounded-xl bg-yellow-100 flex items-center justify-center mx-auto mb-2">
                <Wallet className="h-4 w-4 sm:h-5 sm:w-5 text-yellow-600" />
              </div>
              <p className="text-[10px] sm:text-xs text-muted-foreground">Caisse</p>
              <p className="text-xs sm:text-sm font-bold text-yellow-600">{formatCurrency(totalCaisse)}</p>
            </CardContent>
          </Card>

          <Card className="bg-card shadow-sm">
            <CardContent className="p-3 text-center">
              <div className="h-9 w-9 sm:h-10 sm:w-10 rounded-xl bg-accent/20 flex items-center justify-center mx-auto mb-2">
                <TrendingUp className="h-4 w-4 sm:h-5 sm:w-5 text-accent" />
              </div>
              <p className="text-[10px] sm:text-xs text-muted-foreground">Tontines</p>
              <p className="text-xs sm:text-sm font-bold text-accent">
                {tontines.filter(t => t.isActive).length}
              </p>
              <p className="text-[10px] text-muted-foreground">actives</p>
            </CardContent>
          </Card>

          <Card className="bg-card shadow-sm">
            <CardContent className="p-3 text-center">
              <div className="h-9 w-9 sm:h-10 sm:w-10 rounded-xl bg-blue-100 flex items-center justify-center mx-auto mb-2">
                <GraduationCap className="h-4 w-4 sm:h-5 sm:w-5 text-blue-600" />
              </div>
              <p className="text-[10px] sm:text-xs text-muted-foreground">B. Scolaire</p>
              <p className="text-xs sm:text-sm font-bold text-blue-600">
                {formatCurrency(banqueScolaire?.soldeTotal || 0)}
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="px-4 pt-6 space-y-6">
        {/* Prochaine Séance */}
        {prochaineSeance && (
          <section>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Calendar className="h-5 w-5 text-primary" />
                <h2 className="text-sm sm:text-base font-semibold text-foreground">Prochaine Séance</h2>
              </div>
              <button 
                onClick={() => navigate('seances')}
                className="text-xs sm:text-sm text-primary font-medium flex items-center gap-1"
              >
                Voir tout <ChevronRight className="h-4 w-4" />
              </button>
            </div>
            
            <Card className="bg-card">
              <CardContent className="p-3 sm:p-4">
                <div className="flex gap-3 sm:gap-4">
                  <div className="flex-shrink-0 bg-primary text-primary-foreground rounded-lg w-12 h-12 sm:w-14 sm:h-14 flex flex-col items-center justify-center">
                    <span className="text-lg sm:text-xl font-bold leading-none">
                      {getDateParts(prochaineSeance.date).day}
                    </span>
                    <span className="text-[9px] sm:text-[10px] uppercase">
                      {getDateParts(prochaineSeance.date).month}
                    </span>
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-foreground text-sm">Réunion Ordinaire</h3>
                    <div className="flex items-center gap-1 text-xs sm:text-sm text-muted-foreground mt-1">
                      <Clock className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                      <span>{prochaineSeance.heure}</span>
                    </div>
                    <div className="flex items-center gap-1 text-xs sm:text-sm text-muted-foreground mt-0.5">
                      <MapPin className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                      <span className="truncate">{prochaineSeance.lieu}</span>
                    </div>
                  </div>
                  
                  <ChevronRight className="h-5 w-5 text-muted-foreground flex-shrink-0 self-center" />
                </div>
              </CardContent>
            </Card>
          </section>
        )}

        {/* Prochains Bénéficiaires Tontines */}
        {tontinesWithBeneficiaire.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-primary" />
                <h2 className="text-sm sm:text-base font-semibold text-foreground">Prochains Bénéficiaires</h2>
              </div>
              <button 
                onClick={() => navigate('tontines')}
                className="text-xs sm:text-sm text-primary font-medium flex items-center gap-1"
              >
                Voir tout <ChevronRight className="h-4 w-4" />
              </button>
            </div>
            
            <div className="space-y-2">
              {tontinesWithBeneficiaire.map(tontine => {
                const beneficiaire = members.find(m => m.id === tontine.prochainBeneficiaireId);
                if (!beneficiaire) return null;
                return (
                  <Card key={tontine.id} className="bg-card cursor-pointer hover:shadow-md transition-shadow"
                    onClick={() => navigate('tontines')}>
                    <CardContent className="p-3">
                      <div className="flex items-center gap-3">
                        <MemberAvatar member={beneficiaire} size="md" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-foreground">
                            {beneficiaire.firstName} {beneficiaire.lastName}
                          </p>
                          <p className="text-xs text-muted-foreground truncate">{tontine.name}</p>
                        </div>
                        <div className="text-right">
                          {tontine.prochainBeneficiaireDate && (
                            <p className="text-xs text-primary font-medium">
                              {new Date(tontine.prochainBeneficiaireDate).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
                            </p>
                          )}
                          <Badge variant="outline" className="text-[10px]">Cycle {tontine.cycleActuel}</Badge>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </section>
        )}

        {/* Transactions Récentes */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <CircleDollarSign className="h-5 w-5 text-primary" />
              <h2 className="text-sm sm:text-base font-semibold text-foreground">Transactions Récentes</h2>
            </div>
            <button 
              onClick={() => navigate('banques')}
              className="text-xs sm:text-sm text-primary font-medium flex items-center gap-1"
            >
              Voir tout <ChevronRight className="h-4 w-4" />
            </button>
          </div>
          
          <Card className="bg-card">
            <CardContent className="p-0">
              {recentTransactions.map((tx, idx) => {
                const member = members.find(m => m.id === tx.memberId);
                const { icon: TxIcon, color } = getTransactionIcon(tx.bankType);
                const isDeposit = tx.type === 'depot';
                const showAmount = canViewAmount(tx.memberId);
                
                return (
                  <div 
                    key={tx.id} 
                    className={`flex items-center justify-between p-3 sm:p-4 ${idx < recentTransactions.length - 1 ? 'border-b border-border' : ''}`}
                  >
                    <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
                      <div className={`h-8 w-8 sm:h-10 sm:w-10 rounded-full ${color} flex items-center justify-center flex-shrink-0`}>
                        <TxIcon className="h-4 w-4 sm:h-5 sm:w-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs sm:text-sm font-medium text-foreground truncate">
                          {tx.description || (isDeposit ? 'Dépôt' : 'Retrait')}
                        </p>
                        <div className="flex items-center gap-1 sm:gap-2 mt-0.5 flex-wrap">
                          <span className="text-[10px] sm:text-xs text-muted-foreground truncate">
                            {member?.firstName} {member?.lastName}
                          </span>
                          <Badge variant="secondary" className="text-[8px] sm:text-[10px] px-1 py-0">
                            {tx.bankType}
                          </Badge>
                        </div>
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0 ml-2">
                      {showAmount ? (
                        <p className={`text-xs sm:text-sm font-bold ${isDeposit ? 'text-primary' : 'text-accent'}`}>
                          {isDeposit ? '+' : '-'}{formatCurrency(tx.montant)}
                        </p>
                      ) : (
                        <div className="flex items-center gap-1 text-muted-foreground">
                          <Lock className="h-3 w-3 sm:h-4 sm:w-4" />
                          <span className="text-xs sm:text-sm">***</span>
                        </div>
                      )}
                      <p className="text-[10px] text-muted-foreground">
                        {new Date(tx.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }).replace('.', '')}
                      </p>
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </section>

        {/* Nouvelles de Famille (from DB) */}
        {nouvellesFamilleData.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Heart className="h-5 w-5 text-primary" />
                <h2 className="text-sm sm:text-base font-semibold text-foreground">Nouvelles de Famille</h2>
              </div>
              <button 
                onClick={() => navigate('nouvelles-famille')}
                className="text-xs sm:text-sm text-primary font-medium flex items-center gap-1"
              >
                Voir tout <ChevronRight className="h-4 w-4" />
              </button>
            </div>
            
            <div className="space-y-3">
              {nouvellesFamilleData.slice(0, 3).map(nouvelle => {
                const member = members.find(m => m.id === nouvelle.memberId);
                const { icon: NIcon, color, bgColor, borderColor } = getNouvelleIcon(nouvelle.type);
                
                return (
                  <Card key={nouvelle.id} className={`bg-card border-l-4 ${borderColor}`}>
                    <CardContent className="p-3 sm:p-4">
                      <div className="flex items-start gap-3">
                        <div className={`h-9 w-9 sm:h-10 sm:w-10 rounded-full ${bgColor} flex items-center justify-center flex-shrink-0`}>
                          <NIcon className={`h-4 w-4 sm:h-5 sm:w-5 ${color}`} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold text-foreground text-sm">{nouvelle.titre}</h3>
                          <p className="text-[10px] sm:text-xs text-muted-foreground mb-1 sm:mb-2">
                            {formatDate(nouvelle.date)}
                          </p>
                          <p className="text-xs sm:text-sm text-muted-foreground line-clamp-2">
                            {nouvelle.description}
                          </p>
                          <div className="flex items-center justify-between mt-2 sm:mt-3">
                            <div className="flex items-center gap-2">
                              {member && <MemberAvatar member={member} size="sm" />}
                              <span className="text-[10px] sm:text-xs text-muted-foreground">
                                {member?.firstName} {member?.lastName}
                              </span>
                            </div>
                            {nouvelle.montantSolidarite && (
                              <div className="flex items-center gap-1 text-primary">
                                <Wallet className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                                <span className="text-[10px] sm:text-xs font-bold">
                                  {formatCurrency(nouvelle.montantSolidarite)}
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </section>
        )}

        {/* Documents Quick Link */}
        <section>
          <Card 
            className="bg-card cursor-pointer hover:shadow-md transition-shadow"
            onClick={() => navigate('documents')}
          >
            <CardContent className="p-3 sm:p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 sm:h-10 sm:w-10 rounded-xl bg-primary/10 flex items-center justify-center">
                    <FileText className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground text-sm">Documents</h3>
                    <p className="text-[10px] sm:text-xs text-muted-foreground">
                      Statuts, règlements et PV
                    </p>
                  </div>
                </div>
                <ChevronRight className="h-5 w-5 text-muted-foreground" />
              </div>
            </CardContent>
          </Card>
        </section>
      </div>

      {/* Edit Quick Access Modal */}
      <Dialog open={showEditQuickAccess} onOpenChange={setShowEditQuickAccess}>
        <DialogContent className="max-w-sm mx-4">
          <DialogHeader>
            <DialogTitle>Personnaliser l'accès rapide</DialogTitle>
            <DialogDescription>Sélectionnez les éléments à afficher</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 max-h-[50vh] overflow-y-auto">
            {ALL_QUICK_ACCESS.filter(item => !item.adminOnly || isAdmin).map(item => {
              const Icon = item.icon;
              return (
                <label key={item.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted cursor-pointer">
                  <Checkbox
                    checked={selectedItems.includes(item.id)}
                    onCheckedChange={() => toggleItem(item.id)}
                  />
                  <div className={`h-8 w-8 rounded-lg ${item.color} flex items-center justify-center`}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <span className="text-sm font-medium">{item.label}</span>
                </label>
              );
            })}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEditQuickAccess(false)}>Annuler</Button>
            <Button onClick={handleSaveQuickAccess}>Enregistrer</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default HomePage;
