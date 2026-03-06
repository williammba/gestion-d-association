import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { 
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { SectionHeader } from '@/components/SectionHeader';
import { MemberSearchSelect } from '@/components/MemberSearchSelect';
import { MemberAvatar } from '@/components/MemberAvatar';
import { useAuth } from '@/contexts/AuthContext';
import { 
  useBankTransactions, useBankAccounts, useAddBankTransaction,
  useUpdateBankTransaction, useDeleteBankTransaction,
  useCaisseTransactions, useCaisseAccounts, useAddCaisseTransaction 
} from '@/hooks/useTransactions';
import { useLoans, useAddLoan, useRepayLoan } from '@/hooks/useLoans';
import { useMembers } from '@/hooks/useMembers';
import { BankType, CaisseType, BankTransaction, Loan } from '@/types';
import { formatCurrency, formatDateShort } from '@/data/mockData';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useQueryClient } from '@tanstack/react-query';
import { 
  Landmark, GraduationCap, Calendar, Plus, ArrowDownLeft, ArrowUpRight,
  Info, Percent, Wallet, Heart, AlertTriangle, Edit, Trash2, CreditCard,
  CheckCircle2, Settings, Save
} from 'lucide-react';

type TabType = 'scolaire' | 'annuelle' | 'caisses';

const BanquesFinancesPage = () => {
  const { isAdmin, currentAssociation } = useAuth();
  const queryClient = useQueryClient();
  const { data: members = [] } = useMembers();
  const { data: bankAccounts = [] } = useBankAccounts();
  const { data: allBankTransactions = [] } = useBankTransactions();
  const { data: caisseAccounts = [] } = useCaisseAccounts();
  const { data: allCaisseTransactions = [] } = useCaisseTransactions();
  const { data: loans = [] } = useLoans();
  
  const addBankTransaction = useAddBankTransaction();
  const updateBankTransaction = useUpdateBankTransaction();
  const deleteBankTransaction = useDeleteBankTransaction();
  const addCaisseTransaction = useAddCaisseTransaction();
  const addLoan = useAddLoan();
  const repayLoan = useRepayLoan();

  const [activeTab, setActiveTab] = useState<TabType>('scolaire');
  const [activeCaisse, setActiveCaisse] = useState<CaisseType>('secours');
  const [showTransactionModal, setShowTransactionModal] = useState(false);
  const [showLoanModal, setShowLoanModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState<BankTransaction | null>(null);
  const [transactionType, setTransactionType] = useState<'depot' | 'retrait'>('depot');

  // Bank/Caisse management modals
  const [showCreateBankModal, setShowCreateBankModal] = useState(false);
  const [showEditBankModal, setShowEditBankModal] = useState(false);
  const [showDeleteBankConfirm, setShowDeleteBankConfirm] = useState(false);
  const [showCreateCaisseModal, setShowCreateCaisseModal] = useState(false);
  const [showEditCaisseModal, setShowEditCaisseModal] = useState(false);
  const [showDeleteCaisseConfirm, setShowDeleteCaisseConfirm] = useState(false);

  // Bank form
  const [bankFormName, setBankFormName] = useState('');
  const [bankFormType, setBankFormType] = useState<BankType>('scolaire');
  const [bankFormTaux, setBankFormTaux] = useState('0');
  const [bankFormConditions, setBankFormConditions] = useState('');

  // Caisse form
  const [caisseFormType, setCaisseFormType] = useState<CaisseType>('secours');
  const [caisseFormDescription, setCaisseFormDescription] = useState('');

  // Form states
  const [formMemberId, setFormMemberId] = useState('');
  const [formMontant, setFormMontant] = useState('');
  const [formDescription, setFormDescription] = useState('');
  
  // Loan form states
  const [loanMemberId, setLoanMemberId] = useState('');
  const [loanMontant, setLoanMontant] = useState('');
  const [loanTaux, setLoanTaux] = useState('5');
  const [loanDateRemboursement, setLoanDateRemboursement] = useState('');

  const currentBankAccount = bankAccounts.find(a => a.type === activeTab);
  const currentBankTransactions = allBankTransactions
    .filter(t => t.bankType === activeTab)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  
  const currentLoans = loans.filter(l => l.bankType === activeTab);
  const activeLoans = currentLoans.filter(l => !l.isRembourse);

  const currentCaisseAccount = caisseAccounts.find(a => a.type === activeCaisse);
  const currentCaisseTransactions = allCaisseTransactions
    .filter(t => t.caisseType === activeCaisse)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const calculateStats = (transactions: BankTransaction[]) => {
    const deposits = transactions.filter(t => t.type === 'depot').reduce((acc, t) => acc + t.montant, 0);
    const withdrawals = transactions.filter(t => t.type === 'retrait').reduce((acc, t) => acc + t.montant, 0);
    return { deposits, withdrawals };
  };

  const handleSaveTransaction = async () => {
    if (!formMemberId || !formMontant) return;
    if (activeTab === 'caisses') {
      await addCaisseTransaction.mutateAsync({
        memberId: formMemberId,
        type: transactionType === 'depot' ? 'entree' : 'sortie',
        montant: Number(formMontant),
        caisseType: activeCaisse,
        date: new Date().toISOString().split('T')[0],
        description: formDescription || undefined,
      });
    } else {
      await addBankTransaction.mutateAsync({
        memberId: formMemberId,
        type: transactionType,
        montant: Number(formMontant),
        bankType: activeTab as BankType,
        date: new Date().toISOString().split('T')[0],
        description: formDescription || undefined,
      });
    }
    resetForm();
    setShowTransactionModal(false);
  };

  const handleSaveLoan = async () => {
    if (!loanMemberId || !loanMontant || !loanDateRemboursement) return;
    const montant = Number(loanMontant);
    const taux = Number(loanTaux);
    const montantARembourser = montant + (montant * taux / 100);
    await addLoan.mutateAsync({
      memberId: loanMemberId,
      bankType: activeTab as BankType,
      montantEmprunte: montant,
      tauxInteret: taux,
      montantARembourser,
      dateEmprunt: new Date().toISOString().split('T')[0],
      dateRemboursement: loanDateRemboursement,
      isRembourse: false,
    });
    resetLoanForm();
    setShowLoanModal(false);
  };

  const handleEditTransaction = (transaction: BankTransaction) => {
    setSelectedTransaction(transaction);
    setFormMemberId(transaction.memberId);
    setFormMontant(transaction.montant.toString());
    setFormDescription(transaction.description || '');
    setTransactionType(transaction.type as 'depot' | 'retrait');
    setShowEditModal(true);
  };

  const handleUpdateTransaction = async () => {
    if (!selectedTransaction) return;
    await updateBankTransaction.mutateAsync({
      id: selectedTransaction.id,
      updates: {
        memberId: formMemberId,
        montant: Number(formMontant),
        description: formDescription || undefined,
        type: transactionType,
      }
    });
    resetForm();
    setShowEditModal(false);
    setSelectedTransaction(null);
  };

  const handleDeleteTransaction = async (id: string) => {
    if (confirm('Êtes-vous sûr de vouloir supprimer cette transaction ?')) {
      await deleteBankTransaction.mutateAsync(id);
    }
  };

  // Bank CRUD
  const handleCreateBank = async () => {
    const { error } = await supabase.from('bank_accounts').insert({
      type: bankFormType,
      taux_interet: Number(bankFormTaux),
      conditions_retrait: bankFormConditions || null,
      association_id: currentAssociation?.id || null,
    });
    if (error) { toast.error('Erreur: ' + error.message); return; }
    toast.success('Banque créée');
    queryClient.invalidateQueries({ queryKey: ['bank_accounts'] });
    setShowCreateBankModal(false);
    setBankFormTaux('0');
    setBankFormConditions('');
  };

  const handleUpdateBank = async () => {
    if (!currentBankAccount) return;
    const { error } = await supabase.from('bank_accounts').update({
      taux_interet: Number(bankFormTaux),
      conditions_retrait: bankFormConditions || null,
    }).eq('id', currentBankAccount.id);
    if (error) { toast.error('Erreur: ' + error.message); return; }
    toast.success('Banque mise à jour');
    queryClient.invalidateQueries({ queryKey: ['bank_accounts'] });
    setShowEditBankModal(false);
  };

  const handleDeleteBank = async () => {
    if (!currentBankAccount) return;
    const { error } = await supabase.from('bank_accounts').delete().eq('id', currentBankAccount.id);
    if (error) { toast.error('Erreur: ' + error.message); return; }
    toast.success('Banque supprimée');
    queryClient.invalidateQueries({ queryKey: ['bank_accounts'] });
    setShowDeleteBankConfirm(false);
  };

  // Caisse CRUD
  const handleCreateCaisse = async () => {
    const { error } = await supabase.from('caisse_accounts').insert({
      type: caisseFormType,
      description: caisseFormDescription || null,
      association_id: currentAssociation?.id || null,
    });
    if (error) { toast.error('Erreur: ' + error.message); return; }
    toast.success('Caisse créée');
    queryClient.invalidateQueries({ queryKey: ['caisse_accounts'] });
    setShowCreateCaisseModal(false);
    setCaisseFormDescription('');
  };

  const handleUpdateCaisse = async () => {
    if (!currentCaisseAccount) return;
    const { error } = await supabase.from('caisse_accounts').update({
      description: caisseFormDescription || null,
    }).eq('id', currentCaisseAccount.id);
    if (error) { toast.error('Erreur: ' + error.message); return; }
    toast.success('Caisse mise à jour');
    queryClient.invalidateQueries({ queryKey: ['caisse_accounts'] });
    setShowEditCaisseModal(false);
  };

  const handleDeleteCaisse = async () => {
    if (!currentCaisseAccount) return;
    const { error } = await supabase.from('caisse_accounts').delete().eq('id', currentCaisseAccount.id);
    if (error) { toast.error('Erreur: ' + error.message); return; }
    toast.success('Caisse supprimée');
    queryClient.invalidateQueries({ queryKey: ['caisse_accounts'] });
    setShowDeleteCaisseConfirm(false);
  };

  const resetForm = () => {
    setFormMemberId('');
    setFormMontant('');
    setFormDescription('');
    setTransactionType('depot');
  };

  const resetLoanForm = () => {
    setLoanMemberId('');
    setLoanMontant('');
    setLoanTaux('5');
    setLoanDateRemboursement('');
  };

  const renderBankContent = (type: BankType) => {
    const account = bankAccounts.find(a => a.type === type);
    const transactions = allBankTransactions
      .filter(t => t.bankType === type)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    const stats = calculateStats(transactions);
    const typeLoans = loans.filter(l => l.bankType === type);
    const typeActiveLoans = typeLoans.filter(l => !l.isRembourse);

    if (!account) {
      return (
        <div className="text-center py-12">
          <Landmark className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground mb-4">Aucune banque {type === 'scolaire' ? 'scolaire' : 'annuelle'} créée</p>
          {isAdmin && (
            <Button onClick={() => {
              setBankFormType(type);
              setBankFormTaux('0');
              setBankFormConditions('');
              setShowCreateBankModal(true);
            }}>
              <Plus className="h-4 w-4 mr-2" />
              Créer la banque
            </Button>
          )}
        </div>
      );
    }

    return (
      <div className="space-y-4">
        {/* Solde */}
        <Card className="bg-primary text-primary-foreground">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-primary-foreground/80">
                  Solde total - Banque {type === 'scolaire' ? 'Scolaire' : 'Annuelle'}
                </p>
                <p className="text-2xl font-bold mt-1">
                  {formatCurrency(account.soldeTotal || 0)}
                </p>
              </div>
              <div className="h-12 w-12 rounded-full bg-primary-foreground/20 flex items-center justify-center">
                {type === 'scolaire' ? <GraduationCap className="h-6 w-6" /> : <Calendar className="h-6 w-6" />}
              </div>
            </div>
            <div className="flex items-center gap-2 mt-3">
              <Badge className="bg-primary-foreground/20 text-primary-foreground border-0">
                <Percent className="h-3 w-3 mr-1" />
                {account.tauxInteret || 0}% d'intérêt
              </Badge>
              {isAdmin && (
                <div className="flex gap-1 ml-auto">
                  <Button size="sm" variant="ghost" className="h-7 text-primary-foreground/80 hover:text-primary-foreground"
                    onClick={() => {
                      setBankFormTaux(String(account.tauxInteret || 0));
                      setBankFormConditions(account.conditionsRetrait || '');
                      setShowEditBankModal(true);
                    }}>
                    <Edit className="h-3 w-3" />
                  </Button>
                  <Button size="sm" variant="ghost" className="h-7 text-primary-foreground/80 hover:text-primary-foreground"
                    onClick={() => setShowDeleteBankConfirm(true)}>
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-2">
          <Card>
            <CardContent className="p-3">
              <div className="flex items-center gap-1 mb-1">
                <ArrowDownLeft className="h-3 w-3 text-primary" />
                <span className="text-[10px] text-muted-foreground">Épargnes</span>
              </div>
              <p className="text-sm font-bold text-primary">{formatCurrency(stats.deposits)}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-3">
              <div className="flex items-center gap-1 mb-1">
                <ArrowUpRight className="h-3 w-3 text-accent" />
                <span className="text-[10px] text-muted-foreground">Retraits</span>
              </div>
              <p className="text-sm font-bold text-accent">{formatCurrency(stats.withdrawals)}</p>
            </CardContent>
          </Card>
        </div>

        {/* Emprunts actifs */}
        {typeActiveLoans.length > 0 && (
          <section>
            <SectionHeader title="Emprunts en cours" icon={CreditCard} />
            <Card>
              <CardContent className="p-3">
                {typeActiveLoans.map(loan => {
                  const member = members.find(m => m.id === loan.memberId);
                  return (
                    <div key={loan.id} className="flex items-center justify-between py-2 border-b last:border-0">
                      <div className="flex items-center gap-2">
                        {member && <MemberAvatar member={member} size="sm" />}
                        <div>
                          <p className="text-sm font-medium">{member?.firstName} {member?.lastName}</p>
                          <p className="text-xs text-muted-foreground">Remb. le {formatDateShort(loan.dateRemboursement)}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-bold text-accent">{formatCurrency(loan.montantARembourser)}</p>
                        {isAdmin && (
                          <Button size="sm" variant="ghost" className="h-6 text-xs text-primary"
                            onClick={() => repayLoan.mutate(loan.id)}>
                            <CheckCircle2 className="h-3 w-3 mr-1" />Rembourser
                          </Button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          </section>
        )}

        {/* Conditions */}
        {account.conditionsRetrait && (
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2">
                <Info className="h-4 w-4 text-muted-foreground" />
                Conditions et règles
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <p className="text-sm text-muted-foreground whitespace-pre-line">{account.conditionsRetrait}</p>
            </CardContent>
          </Card>
        )}

        {/* Transactions */}
        <section>
          <SectionHeader title="Transactions récentes" icon={Landmark}
            action={isAdmin && (
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={() => setShowLoanModal(true)}>
                  <CreditCard className="h-4 w-4 mr-1" />Emprunt
                </Button>
                <Button size="sm" onClick={() => setShowTransactionModal(true)}>
                  <Plus className="h-4 w-4 mr-1" />Nouvelle
                </Button>
              </div>
            )} />
          <Card>
            <CardContent className="p-3">
              {transactions.length > 0 ? transactions.map(transaction => {
                const member = members.find(m => m.id === transaction.memberId);
                return (
                  <div key={transaction.id} className="flex items-center justify-between py-2 border-b last:border-0">
                    <div className="flex items-center gap-2">
                      {member && <MemberAvatar member={member} size="sm" />}
                      <div>
                        <p className="text-sm font-medium">{member?.firstName} {member?.lastName}</p>
                        <p className="text-xs text-muted-foreground">
                          {formatDateShort(transaction.date)}
                          {transaction.description && ` • ${transaction.description}`}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <p className={`text-sm font-semibold ${transaction.type === 'depot' ? 'text-primary' : 'text-accent'}`}>
                        {transaction.type === 'depot' ? '+' : '-'}{formatCurrency(transaction.montant)}
                      </p>
                      {isAdmin && (
                        <div className="flex gap-1">
                          <Button size="sm" variant="ghost" className="h-6 w-6 p-0"
                            onClick={() => handleEditTransaction(transaction)}>
                            <Edit className="h-3 w-3" />
                          </Button>
                          <Button size="sm" variant="ghost" className="h-6 w-6 p-0 text-destructive"
                            onClick={() => handleDeleteTransaction(transaction.id)}>
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              }) : (
                <p className="text-center text-muted-foreground py-6">Aucune transaction</p>
              )}
            </CardContent>
          </Card>
        </section>
      </div>
    );
  };

  const renderCaissesContent = () => (
    <div className="space-y-4">
      <div className="flex gap-2">
        <Button variant={activeCaisse === 'secours' ? 'default' : 'outline'} size="sm" className="flex-1"
          onClick={() => setActiveCaisse('secours')}>
          <Heart className="h-4 w-4 mr-1" />Secours
        </Button>
        <Button variant={activeCaisse === 'sanctions' ? 'default' : 'outline'} size="sm" className="flex-1"
          onClick={() => setActiveCaisse('sanctions')}>
          <AlertTriangle className="h-4 w-4 mr-1" />Sanctions
        </Button>
        {isAdmin && (
          <Button size="sm" variant="outline" onClick={() => {
            setCaisseFormType(activeCaisse);
            setCaisseFormDescription('');
            setShowCreateCaisseModal(true);
          }}>
            <Plus className="h-4 w-4" />
          </Button>
        )}
      </div>

      {currentCaisseAccount ? (
        <>
          <Card className={activeCaisse === 'secours' ? 'bg-primary text-primary-foreground' : 'bg-accent text-accent-foreground'}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-sm ${activeCaisse === 'secours' ? 'text-primary-foreground/80' : 'text-accent-foreground/80'}`}>
                    Caisse {activeCaisse === 'secours' ? 'de Secours' : 'des Sanctions'}
                  </p>
                  <p className="text-2xl font-bold mt-1">{formatCurrency(currentCaisseAccount.soldeTotal)}</p>
                </div>
                <div className={`h-12 w-12 rounded-full ${activeCaisse === 'secours' ? 'bg-primary-foreground/20' : 'bg-accent-foreground/20'} flex items-center justify-center`}>
                  {activeCaisse === 'secours' ? <Heart className="h-6 w-6" /> : <AlertTriangle className="h-6 w-6" />}
                </div>
              </div>
              {isAdmin && (
                <div className="flex gap-1 mt-2">
                  <Button size="sm" variant="ghost" className="h-7"
                    onClick={() => {
                      setCaisseFormDescription(currentCaisseAccount.description || '');
                      setShowEditCaisseModal(true);
                    }}>
                    <Edit className="h-3 w-3 mr-1" /> Modifier
                  </Button>
                  <Button size="sm" variant="ghost" className="h-7"
                    onClick={() => setShowDeleteCaisseConfirm(true)}>
                    <Trash2 className="h-3 w-3 mr-1" /> Supprimer
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {currentCaisseAccount.description && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Info className="h-4 w-4 text-muted-foreground" />
                  Description et règles
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <p className="text-sm text-muted-foreground whitespace-pre-line">{currentCaisseAccount.description}</p>
              </CardContent>
            </Card>
          )}

          <section>
            <SectionHeader title="Mouvements récents" icon={Wallet}
              action={isAdmin && (
                <Button size="sm" onClick={() => setShowTransactionModal(true)}>
                  <Plus className="h-4 w-4 mr-1" />Nouvelle
                </Button>
              )} />
            <Card>
              <CardContent className="p-3">
                {currentCaisseTransactions.length > 0 ? currentCaisseTransactions.map(transaction => {
                  const member = members.find(m => m.id === transaction.memberId);
                  return (
                    <div key={transaction.id} className="flex items-center justify-between py-2 border-b last:border-0">
                      <div className="flex items-center gap-2">
                        <div className={`p-1.5 rounded-full ${transaction.type === 'entree' ? 'bg-primary/10' : 'bg-accent/10'}`}>
                          {transaction.type === 'entree' ? <ArrowDownLeft className="h-3.5 w-3.5 text-primary" /> : <ArrowUpRight className="h-3.5 w-3.5 text-accent" />}
                        </div>
                        <div>
                          <p className="text-sm font-medium">
                            {member ? `${member.firstName} ${member.lastName}` : transaction.description || (transaction.type === 'entree' ? 'Entrée' : 'Sortie')}
                          </p>
                          <p className="text-xs text-muted-foreground">{formatDateShort(transaction.date)}</p>
                        </div>
                      </div>
                      <p className={`text-sm font-semibold ${transaction.type === 'entree' ? 'text-primary' : 'text-accent'}`}>
                        {transaction.type === 'entree' ? '+' : '-'}{formatCurrency(transaction.montant)}
                      </p>
                    </div>
                  );
                }) : (
                  <p className="text-center text-muted-foreground py-6">Aucun mouvement</p>
                )}
              </CardContent>
            </Card>
          </section>
        </>
      ) : (
        <div className="text-center py-12">
          <Wallet className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground mb-4">Aucune caisse {activeCaisse} créée</p>
          {isAdmin && (
            <Button onClick={() => {
              setCaisseFormType(activeCaisse);
              setCaisseFormDescription('');
              setShowCreateCaisseModal(true);
            }}>
              <Plus className="h-4 w-4 mr-2" />Créer la caisse
            </Button>
          )}
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen pb-20">
      <div className="bg-primary px-4 pt-6 pb-4">
        <h1 className="text-xl font-bold text-primary-foreground mb-2">Banques et Finances</h1>
        <p className="text-sm text-primary-foreground/80">Épargnes, emprunts et caisses</p>
      </div>

      <div className="px-4 py-4">
        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as TabType)}>
          <TabsList className="w-full grid grid-cols-3">
            <TabsTrigger value="scolaire" className="text-xs">
              <GraduationCap className="h-3 w-3 mr-1" />Scolaire
            </TabsTrigger>
            <TabsTrigger value="annuelle" className="text-xs">
              <Calendar className="h-3 w-3 mr-1" />Annuelle
            </TabsTrigger>
            <TabsTrigger value="caisses" className="text-xs">
              <Wallet className="h-3 w-3 mr-1" />Caisses
            </TabsTrigger>
          </TabsList>
          <TabsContent value="scolaire" className="mt-4">{renderBankContent('scolaire')}</TabsContent>
          <TabsContent value="annuelle" className="mt-4">{renderBankContent('annuelle')}</TabsContent>
          <TabsContent value="caisses" className="mt-4">{renderCaissesContent()}</TabsContent>
        </Tabs>
      </div>

      {/* Transaction Modal */}
      <Dialog open={showTransactionModal} onOpenChange={setShowTransactionModal}>
        <DialogContent className="max-w-md mx-4">
          <DialogHeader><DialogTitle>Nouvelle transaction</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-2">
              <Button variant={transactionType === 'depot' ? 'default' : 'outline'}
                onClick={() => setTransactionType('depot')} className="flex flex-col items-center gap-1 h-auto py-2" size="sm">
                <ArrowDownLeft className="h-4 w-4" />
                <span className="text-xs">{activeTab === 'caisses' ? 'Entrée' : 'Épargne'}</span>
              </Button>
              <Button variant={transactionType === 'retrait' ? 'destructive' : 'outline'}
                onClick={() => setTransactionType('retrait')} className="flex flex-col items-center gap-1 h-auto py-2" size="sm">
                <ArrowUpRight className="h-4 w-4" />
                <span className="text-xs">{activeTab === 'caisses' ? 'Sortie' : 'Retrait'}</span>
              </Button>
            </div>
            <div className="space-y-2">
              <Label>Membre</Label>
              <MemberSearchSelect members={members} value={formMemberId} onValueChange={setFormMemberId} placeholder="Sélectionner un membre" />
            </div>
            <div className="space-y-2">
              <Label>Montant (FCFA)</Label>
              <Input type="number" placeholder="Ex: 50000" value={formMontant} onChange={(e) => setFormMontant(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Description (optionnel)</Label>
              <Input placeholder="Ex: Épargne mensuelle" value={formDescription} onChange={(e) => setFormDescription(e.target.value)} />
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => { setShowTransactionModal(false); resetForm(); }}>Annuler</Button>
            <Button onClick={handleSaveTransaction} disabled={!formMemberId || !formMontant}>Enregistrer</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Loan Modal */}
      <Dialog open={showLoanModal} onOpenChange={setShowLoanModal}>
        <DialogContent className="max-w-md mx-4">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><CreditCard className="h-5 w-5 text-primary" />Nouvel emprunt</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Membre emprunteur</Label>
              <MemberSearchSelect members={members} value={loanMemberId} onValueChange={setLoanMemberId} placeholder="Sélectionner un membre" />
            </div>
            <div className="space-y-2">
              <Label>Montant emprunté (FCFA)</Label>
              <Input type="number" placeholder="Ex: 100000" value={loanMontant} onChange={(e) => setLoanMontant(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Taux d'intérêt (%)</Label>
              <Input type="number" placeholder="Ex: 5" value={loanTaux} onChange={(e) => setLoanTaux(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Date de remboursement</Label>
              <Input type="date" value={loanDateRemboursement} onChange={(e) => setLoanDateRemboursement(e.target.value)} />
            </div>
            {loanMontant && loanTaux && (
              <Card className="bg-muted">
                <CardContent className="p-3">
                  <p className="text-sm text-muted-foreground">Montant à rembourser :</p>
                  <p className="text-lg font-bold text-primary">
                    {formatCurrency(Number(loanMontant) + (Number(loanMontant) * Number(loanTaux) / 100))}
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => { setShowLoanModal(false); resetLoanForm(); }}>Annuler</Button>
            <Button onClick={handleSaveLoan} disabled={!loanMemberId || !loanMontant || !loanDateRemboursement}>Enregistrer l'emprunt</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Transaction Modal */}
      <Dialog open={showEditModal} onOpenChange={setShowEditModal}>
        <DialogContent className="max-w-md mx-4">
          <DialogHeader><DialogTitle className="flex items-center gap-2"><Edit className="h-5 w-5 text-primary" />Modifier la transaction</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-2">
              <Button variant={transactionType === 'depot' ? 'default' : 'outline'}
                onClick={() => setTransactionType('depot')} className="flex flex-col items-center gap-1 h-auto py-2" size="sm">
                <ArrowDownLeft className="h-4 w-4" /><span className="text-xs">Épargne</span>
              </Button>
              <Button variant={transactionType === 'retrait' ? 'destructive' : 'outline'}
                onClick={() => setTransactionType('retrait')} className="flex flex-col items-center gap-1 h-auto py-2" size="sm">
                <ArrowUpRight className="h-4 w-4" /><span className="text-xs">Retrait</span>
              </Button>
            </div>
            <div className="space-y-2">
              <Label>Membre</Label>
              <MemberSearchSelect members={members} value={formMemberId} onValueChange={setFormMemberId} placeholder="Sélectionner un membre" />
            </div>
            <div className="space-y-2">
              <Label>Montant (FCFA)</Label>
              <Input type="number" placeholder="Ex: 50000" value={formMontant} onChange={(e) => setFormMontant(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Description (optionnel)</Label>
              <Input placeholder="Ex: Épargne mensuelle" value={formDescription} onChange={(e) => setFormDescription(e.target.value)} />
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => { setShowEditModal(false); resetForm(); setSelectedTransaction(null); }}>Annuler</Button>
            <Button onClick={handleUpdateTransaction} disabled={!formMemberId || !formMontant}>Mettre à jour</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Create Bank Modal */}
      <Dialog open={showCreateBankModal} onOpenChange={setShowCreateBankModal}>
        <DialogContent className="max-w-sm mx-4">
          <DialogHeader><DialogTitle>Créer une banque</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Type</Label>
              <Input value={bankFormType === 'scolaire' ? 'Banque Scolaire' : 'Banque Annuelle'} readOnly className="bg-muted" />
            </div>
            <div className="space-y-2">
              <Label>Taux d'intérêt (%)</Label>
              <Input type="number" value={bankFormTaux} onChange={e => setBankFormTaux(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Conditions et règles</Label>
              <Textarea value={bankFormConditions} onChange={e => setBankFormConditions(e.target.value)}
                placeholder="Décrivez les conditions de retrait, règles..." rows={4} />
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setShowCreateBankModal(false)}>Annuler</Button>
            <Button onClick={handleCreateBank}>Créer</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Bank Modal */}
      <Dialog open={showEditBankModal} onOpenChange={setShowEditBankModal}>
        <DialogContent className="max-w-sm mx-4">
          <DialogHeader><DialogTitle>Modifier la banque</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Taux d'intérêt (%)</Label>
              <Input type="number" value={bankFormTaux} onChange={e => setBankFormTaux(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Conditions et règles</Label>
              <Textarea value={bankFormConditions} onChange={e => setBankFormConditions(e.target.value)}
                placeholder="Décrivez les conditions de retrait, règles..." rows={4} />
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setShowEditBankModal(false)}>Annuler</Button>
            <Button onClick={handleUpdateBank}>Enregistrer</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Bank Confirm */}
      <Dialog open={showDeleteBankConfirm} onOpenChange={setShowDeleteBankConfirm}>
        <DialogContent className="max-w-sm mx-4">
          <DialogHeader>
            <DialogTitle className="text-destructive">Supprimer la banque</DialogTitle>
            <DialogDescription>Cette action supprimera la banque et toutes les données associées.</DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setShowDeleteBankConfirm(false)}>Annuler</Button>
            <Button variant="destructive" onClick={handleDeleteBank}>Supprimer</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Create Caisse Modal */}
      <Dialog open={showCreateCaisseModal} onOpenChange={setShowCreateCaisseModal}>
        <DialogContent className="max-w-sm mx-4">
          <DialogHeader><DialogTitle>Créer une caisse</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Type</Label>
              <Input value={caisseFormType === 'secours' ? 'Caisse de Secours' : 'Caisse des Sanctions'} readOnly className="bg-muted" />
            </div>
            <div className="space-y-2">
              <Label>Description et règles</Label>
              <Textarea value={caisseFormDescription} onChange={e => setCaisseFormDescription(e.target.value)}
                placeholder="Décrivez les règles de cette caisse..." rows={4} />
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setShowCreateCaisseModal(false)}>Annuler</Button>
            <Button onClick={handleCreateCaisse}>Créer</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Caisse Modal */}
      <Dialog open={showEditCaisseModal} onOpenChange={setShowEditCaisseModal}>
        <DialogContent className="max-w-sm mx-4">
          <DialogHeader><DialogTitle>Modifier la caisse</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Description et règles</Label>
              <Textarea value={caisseFormDescription} onChange={e => setCaisseFormDescription(e.target.value)}
                placeholder="Décrivez les règles de cette caisse..." rows={4} />
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setShowEditCaisseModal(false)}>Annuler</Button>
            <Button onClick={handleUpdateCaisse}>Enregistrer</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Caisse Confirm */}
      <Dialog open={showDeleteCaisseConfirm} onOpenChange={setShowDeleteCaisseConfirm}>
        <DialogContent className="max-w-sm mx-4">
          <DialogHeader>
            <DialogTitle className="text-destructive">Supprimer la caisse</DialogTitle>
            <DialogDescription>Cette action supprimera la caisse et toutes les données associées.</DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setShowDeleteCaisseConfirm(false)}>Annuler</Button>
            <Button variant="destructive" onClick={handleDeleteCaisse}>Supprimer</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default BanquesFinancesPage;
