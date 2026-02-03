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
  members,
  formatCurrency 
} from '@/data/mockData';
import { BankType } from '@/types';
import { 
  Landmark, 
  GraduationCap, 
  Calendar,
  Plus,
  ArrowDownLeft,
  ArrowUpRight,
  Info,
  Percent
} from 'lucide-react';

const BanquesPage = () => {
  const [activeTab, setActiveTab] = useState<BankType>('scolaire');
  const [showTransactionModal, setShowTransactionModal] = useState(false);
  const [transactionType, setTransactionType] = useState<'depot' | 'retrait'>('depot');

  const currentAccount = bankAccounts.find(a => a.type === activeTab);
  const currentTransactions = bankTransactions
    .filter(t => t.bankType === activeTab)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const totalDeposits = currentTransactions
    .filter(t => t.type === 'depot')
    .reduce((acc, t) => acc + t.montant, 0);
  
  const totalWithdrawals = currentTransactions
    .filter(t => t.type === 'retrait')
    .reduce((acc, t) => acc + t.montant, 0);

  return (
    <div className="min-h-screen pb-20">
      {/* Header */}
      <div className="bg-primary px-4 pt-6 pb-4">
        <h1 className="text-xl font-bold text-primary-foreground mb-2">Banques</h1>
        <p className="text-sm text-primary-foreground/80">
          Épargne et transactions
        </p>
      </div>

      <div className="px-4 py-4">
        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as BankType)}>
          <TabsList className="w-full grid grid-cols-2">
            <TabsTrigger value="scolaire" className="flex items-center gap-1">
              <GraduationCap className="h-4 w-4" />
              Scolaire
            </TabsTrigger>
            <TabsTrigger value="annuelle" className="flex items-center gap-1">
              <Calendar className="h-4 w-4" />
              Annuelle
            </TabsTrigger>
          </TabsList>

          <TabsContent value={activeTab} className="space-y-4 mt-4">
            {currentAccount && (
              <>
                {/* Solde */}
                <Card className="bg-primary text-primary-foreground">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-primary-foreground/80">
                          Solde total - Banque {activeTab === 'scolaire' ? 'Scolaire' : 'Annuelle'}
                        </p>
                        <p className="text-2xl font-bold mt-1">
                          {formatCurrency(currentAccount.soldeTotal)}
                        </p>
                      </div>
                      <div className="h-12 w-12 rounded-full bg-primary-foreground/20 flex items-center justify-center">
                        <Landmark className="h-6 w-6" />
                      </div>
                    </div>
                    <div className="flex items-center gap-2 mt-3">
                      <Badge className="bg-primary-foreground/20 text-primary-foreground border-0">
                        <Percent className="h-3 w-3 mr-1" />
                        {currentAccount.tauxInteret}% d'intérêt
                      </Badge>
                    </div>
                  </CardContent>
                </Card>

                {/* Stats dépôts/retraits */}
                <div className="grid grid-cols-2 gap-3">
                  <Card>
                    <CardContent className="p-3">
                      <div className="flex items-center gap-2 mb-1">
                        <ArrowDownLeft className="h-4 w-4 text-primary" />
                        <span className="text-xs text-muted-foreground">Dépôts</span>
                      </div>
                      <p className="text-lg font-bold text-primary">
                        {formatCurrency(totalDeposits)}
                      </p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-3">
                      <div className="flex items-center gap-2 mb-1">
                        <ArrowUpRight className="h-4 w-4 text-accent" />
                        <span className="text-xs text-muted-foreground">Retraits</span>
                      </div>
                      <p className="text-lg font-bold text-accent">
                        {formatCurrency(totalWithdrawals)}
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
                      {currentAccount.conditionsRetrait}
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
                      {currentTransactions.length > 0 ? (
                        currentTransactions.map(transaction => (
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
              </>
            )}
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
            <div className="grid grid-cols-2 gap-2">
              <Button
                variant={transactionType === 'depot' ? 'default' : 'outline'}
                onClick={() => setTransactionType('depot')}
                className="flex items-center gap-2"
              >
                <ArrowDownLeft className="h-4 w-4" />
                Dépôt
              </Button>
              <Button
                variant={transactionType === 'retrait' ? 'destructive' : 'outline'}
                onClick={() => setTransactionType('retrait')}
                className="flex items-center gap-2"
              >
                <ArrowUpRight className="h-4 w-4" />
                Retrait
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

export default BanquesPage;
