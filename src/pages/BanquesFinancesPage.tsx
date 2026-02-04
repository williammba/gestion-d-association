import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle,
  DialogFooter
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { SectionHeader } from '@/components/SectionHeader';
import { TransactionRow } from '@/components/TransactionRow';
import { 
  bankAccounts, 
  bankTransactions, 
  caisseAccounts,
  caisseTransactions,
  formatCurrency 
} from '@/data/mockData';
import { useAuth } from '@/contexts/AuthContext';
import { BankType, CaisseType } from '@/types';
import { 
  Landmark, 
  GraduationCap, 
  Calendar,
  Plus,
  ArrowDownLeft,
  ArrowUpRight,
  Info,
  Percent,
  Wallet,
  Heart,
  AlertTriangle,
  ShoppingCart
} from 'lucide-react';

type TabType = 'scolaire' | 'annuelle' | 'caisses';

const BanquesFinancesPage = () => {
  const { members } = useAuth();
  const [activeTab, setActiveTab] = useState<TabType>('scolaire');
  const [activeCaisse, setActiveCaisse] = useState<CaisseType>('secours');
  const [showTransactionModal, setShowTransactionModal] = useState(false);
  const [transactionType, setTransactionType] = useState<'depot' | 'retrait' | 'achat'>('depot');

  const currentBankAccount = bankAccounts.find(a => a.type === activeTab);
  const currentBankTransactions = bankTransactions
    .filter(t => t.bankType === activeTab)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const currentCaisseAccount = caisseAccounts.find(a => a.type === activeCaisse);
  const currentCaisseTransactions = caisseTransactions
    .filter(t => t.caisseType === activeCaisse)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const calculateStats = (transactions: typeof bankTransactions) => {
    const deposits = transactions.filter(t => t.type === 'depot').reduce((acc, t) => acc + t.montant, 0);
    const withdrawals = transactions.filter(t => t.type === 'retrait').reduce((acc, t) => acc + t.montant, 0);
    const purchases = transactions.filter(t => t.type === 'achat').reduce((acc, t) => acc + t.montant, 0);
    return { deposits, withdrawals, purchases };
  };

  const bankStats = calculateStats(currentBankTransactions);

  const renderBankContent = (type: BankType) => {
    const account = bankAccounts.find(a => a.type === type);
    const transactions = bankTransactions
      .filter(t => t.bankType === type)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    const stats = calculateStats(transactions);

    if (!account) return null;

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
                  {formatCurrency(account.soldeTotal)}
                </p>
              </div>
              <div className="h-12 w-12 rounded-full bg-primary-foreground/20 flex items-center justify-center">
                {type === 'scolaire' ? (
                  <GraduationCap className="h-6 w-6" />
                ) : (
                  <Calendar className="h-6 w-6" />
                )}
              </div>
            </div>
            <div className="flex items-center gap-2 mt-3">
              <Badge className="bg-primary-foreground/20 text-primary-foreground border-0">
                <Percent className="h-3 w-3 mr-1" />
                {account.tauxInteret}% d'intérêt
              </Badge>
            </div>
          </CardContent>
        </Card>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-2">
          <Card>
            <CardContent className="p-3">
              <div className="flex items-center gap-1 mb-1">
                <ArrowDownLeft className="h-3 w-3 text-primary" />
                <span className="text-[10px] text-muted-foreground">Épargnes</span>
              </div>
              <p className="text-sm font-bold text-primary">
                {formatCurrency(stats.deposits)}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-3">
              <div className="flex items-center gap-1 mb-1">
                <ShoppingCart className="h-3 w-3 text-secondary-foreground" />
                <span className="text-[10px] text-muted-foreground">Achats</span>
              </div>
              <p className="text-sm font-bold">
                {formatCurrency(stats.purchases)}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-3">
              <div className="flex items-center gap-1 mb-1">
                <ArrowUpRight className="h-3 w-3 text-accent" />
                <span className="text-[10px] text-muted-foreground">Retraits</span>
              </div>
              <p className="text-sm font-bold text-accent">
                {formatCurrency(stats.withdrawals)}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Conditions */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <Info className="h-4 w-4 text-muted-foreground" />
              Conditions de retrait
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <p className="text-sm text-muted-foreground">
              {account.conditionsRetrait}
            </p>
          </CardContent>
        </Card>

        {/* Transactions */}
        <section>
          <SectionHeader 
            title="Transactions récentes" 
            icon={Landmark}
            action={
              <Button 
                size="sm" 
                onClick={() => setShowTransactionModal(true)}
              >
                <Plus className="h-4 w-4 mr-1" />
                Nouvelle
              </Button>
            }
          />
          <Card>
            <CardContent className="p-3">
              {transactions.length > 0 ? (
                transactions.map(transaction => (
                  <TransactionRow 
                    key={transaction.id} 
                    transaction={transaction} 
                  />
                ))
              ) : (
                <p className="text-center text-muted-foreground py-6">
                  Aucune transaction
                </p>
              )}
            </CardContent>
          </Card>
        </section>
      </div>
    );
  };

  const renderCaissesContent = () => (
    <div className="space-y-4">
      {/* Sous-onglets caisses */}
      <div className="flex gap-2">
        <Button
          variant={activeCaisse === 'secours' ? 'default' : 'outline'}
          size="sm"
          className="flex-1"
          onClick={() => setActiveCaisse('secours')}
        >
          <Heart className="h-4 w-4 mr-1" />
          Secours
        </Button>
        <Button
          variant={activeCaisse === 'sanctions' ? 'default' : 'outline'}
          size="sm"
          className="flex-1"
          onClick={() => setActiveCaisse('sanctions')}
        >
          <AlertTriangle className="h-4 w-4 mr-1" />
          Sanctions
        </Button>
      </div>

      {currentCaisseAccount && (
        <>
          {/* Solde caisse */}
          <Card className={activeCaisse === 'secours' ? 'bg-primary text-primary-foreground' : 'bg-accent text-accent-foreground'}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-sm ${activeCaisse === 'secours' ? 'text-primary-foreground/80' : 'text-accent-foreground/80'}`}>
                    Caisse {activeCaisse === 'secours' ? 'de Secours' : 'des Sanctions'}
                  </p>
                  <p className="text-2xl font-bold mt-1">
                    {formatCurrency(currentCaisseAccount.soldeTotal)}
                  </p>
                </div>
                <div className={`h-12 w-12 rounded-full ${activeCaisse === 'secours' ? 'bg-primary-foreground/20' : 'bg-accent-foreground/20'} flex items-center justify-center`}>
                  {activeCaisse === 'secours' ? (
                    <Heart className="h-6 w-6" />
                  ) : (
                    <AlertTriangle className="h-6 w-6" />
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Description */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2">
                <Info className="h-4 w-4 text-muted-foreground" />
                Description
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <p className="text-sm text-muted-foreground">
                {currentCaisseAccount.description}
              </p>
            </CardContent>
          </Card>

          {/* Transactions caisse */}
          <section>
            <SectionHeader 
              title="Mouvements récents" 
              icon={Wallet}
              action={
                <Button 
                  size="sm" 
                  onClick={() => setShowTransactionModal(true)}
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Nouvelle
                </Button>
              }
            />
            <Card>
              <CardContent className="p-3">
                {currentCaisseTransactions.length > 0 ? (
                  currentCaisseTransactions.map(transaction => (
                    <div 
                      key={transaction.id}
                      className="flex items-center justify-between py-2 border-b last:border-0"
                    >
                      <div className="flex items-center gap-2">
                        <div className={`p-1.5 rounded-full ${transaction.type === 'entree' ? 'bg-primary/10' : 'bg-accent/10'}`}>
                          {transaction.type === 'entree' ? (
                            <ArrowDownLeft className="h-3.5 w-3.5 text-primary" />
                          ) : (
                            <ArrowUpRight className="h-3.5 w-3.5 text-accent" />
                          )}
                        </div>
                        <div>
                          <p className="text-sm font-medium">
                            {transaction.description || (transaction.type === 'entree' ? 'Entrée' : 'Sortie')}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {new Date(transaction.date).toLocaleDateString('fr-FR')}
                          </p>
                        </div>
                      </div>
                      <p className={`text-sm font-semibold ${transaction.type === 'entree' ? 'text-primary' : 'text-accent'}`}>
                        {transaction.type === 'entree' ? '+' : '-'}
                        {formatCurrency(transaction.montant)}
                      </p>
                    </div>
                  ))
                ) : (
                  <p className="text-center text-muted-foreground py-6">
                    Aucun mouvement
                  </p>
                )}
              </CardContent>
            </Card>
          </section>
        </>
      )}
    </div>
  );

  return (
    <div className="min-h-screen pb-20">
      {/* Header */}
      <div className="bg-primary px-4 pt-6 pb-4">
        <h1 className="text-xl font-bold text-primary-foreground mb-2">Banques et Finances</h1>
        <p className="text-sm text-primary-foreground/80">
          Épargnes, achats et caisses
        </p>
      </div>

      <div className="px-4 py-4">
        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as TabType)}>
          <TabsList className="w-full grid grid-cols-3">
            <TabsTrigger value="scolaire" className="text-xs">
              <GraduationCap className="h-3 w-3 mr-1" />
              Scolaire
            </TabsTrigger>
            <TabsTrigger value="annuelle" className="text-xs">
              <Calendar className="h-3 w-3 mr-1" />
              Annuelle
            </TabsTrigger>
            <TabsTrigger value="caisses" className="text-xs">
              <Wallet className="h-3 w-3 mr-1" />
              Caisses
            </TabsTrigger>
          </TabsList>

          <TabsContent value="scolaire" className="mt-4">
            {renderBankContent('scolaire')}
          </TabsContent>

          <TabsContent value="annuelle" className="mt-4">
            {renderBankContent('annuelle')}
          </TabsContent>

          <TabsContent value="caisses" className="mt-4">
            {renderCaissesContent()}
          </TabsContent>
        </Tabs>
      </div>

      {/* Modal nouvelle transaction */}
      <Dialog open={showTransactionModal} onOpenChange={setShowTransactionModal}>
        <DialogContent className="max-w-md mx-4">
          <DialogHeader>
            <DialogTitle>Nouvelle transaction</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-2">
              <Button
                variant={transactionType === 'depot' ? 'default' : 'outline'}
                onClick={() => setTransactionType('depot')}
                className="flex flex-col items-center gap-1 h-auto py-2"
                size="sm"
              >
                <ArrowDownLeft className="h-4 w-4" />
                <span className="text-xs">Épargne</span>
              </Button>
              <Button
                variant={transactionType === 'achat' ? 'secondary' : 'outline'}
                onClick={() => setTransactionType('achat')}
                className="flex flex-col items-center gap-1 h-auto py-2"
                size="sm"
              >
                <ShoppingCart className="h-4 w-4" />
                <span className="text-xs">Achat</span>
              </Button>
              <Button
                variant={transactionType === 'retrait' ? 'destructive' : 'outline'}
                onClick={() => setTransactionType('retrait')}
                className="flex flex-col items-center gap-1 h-auto py-2"
                size="sm"
              >
                <ArrowUpRight className="h-4 w-4" />
                <span className="text-xs">Retrait</span>
              </Button>
            </div>

            <div className="space-y-2">
              <Label>Membre</Label>
              <Select>
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionner un membre" />
                </SelectTrigger>
                <SelectContent>
                  {members.map(member => (
                    <SelectItem key={member.id} value={member.id}>
                      {member.firstName} {member.lastName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Montant (FCFA)</Label>
              <Input type="number" placeholder="Ex: 50000" />
            </div>

            <div className="space-y-2">
              <Label>Description (optionnel)</Label>
              <Input placeholder="Ex: Épargne mensuelle" />
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setShowTransactionModal(false)}>
              Annuler
            </Button>
            <Button onClick={() => setShowTransactionModal(false)}>
              Enregistrer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default BanquesFinancesPage;
