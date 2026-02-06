import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle,
  DialogFooter
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { MemberCard } from '@/components/MemberCard';
import { MemberAvatar } from '@/components/MemberAvatar';
import { SectionHeader } from '@/components/SectionHeader';
import { useAuth } from '@/contexts/AuthContext';
import { useMembers } from '@/hooks/useMembers';
import { useMemberBankTransactions } from '@/hooks/useTransactions';
import { useMemberLoans } from '@/hooks/useLoans';
import { Member } from '@/types';
import { 
  getRoleLabel, 
  formatDate, 
  formatCurrency,
  formatDateShort
} from '@/data/mockData';
import { 
  Search, 
  Users, 
  Phone, 
  Mail, 
  Calendar,
  Wallet,
  CreditCard,
  ArrowDownLeft,
  ArrowUpRight,
  Heart,
  AlertTriangle,
  Lock
} from 'lucide-react';
import { cn } from '@/lib/utils';

const MembresPage = () => {
  const { isAdmin, currentMember } = useAuth();
  const { data: members = [] } = useMembers();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);

  const filteredMembers = members.filter(member => {
    const fullName = `${member.firstName} ${member.lastName}`.toLowerCase();
    return fullName.includes(searchQuery.toLowerCase());
  });

  // Grouper par rôle
  const bureauMembers = filteredMembers.filter(m => 
    ['president', 'vice-president', 'tresorier', 'tresorier-adjoint', 'secretaire', 'secretaire-adjoint', 'commissaire', 'commissaire-adjoint', 'senseur', 'vice-senseur'].includes(m.role)
  );
  const regularMembers = filteredMembers.filter(m => m.role === 'membre');

  // Vérifie si l'utilisateur peut voir les détails complets
  const canViewFullDetails = isAdmin || selectedMember?.id === currentMember?.id;

  return (
    <div className="min-h-screen pb-20">
      {/* Header */}
      <div className="bg-primary px-4 pt-6 pb-4">
        <h1 className="text-xl font-bold text-primary-foreground mb-4">Membres</h1>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Rechercher un membre..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 bg-background"
          />
        </div>
      </div>

      <div className="px-4 py-4 space-y-6">
        {/* Stats rapides */}
        <div className="flex gap-3">
          <Badge variant="secondary" className="py-1.5">
            <Users className="h-3.5 w-3.5 mr-1" />
            {members.length} membres
          </Badge>
          <Badge variant="outline" className="py-1.5">
            {members.filter(m => m.isActive).length} actifs
          </Badge>
        </div>

        {/* Bureau */}
        {bureauMembers.length > 0 && (
          <section>
            <SectionHeader title="Bureau Exécutif" icon={Users} />
            <div className="space-y-2">
              {bureauMembers.map(member => (
                <MemberCard
                  key={member.id}
                  member={member}
                  onClick={() => setSelectedMember(member)}
                />
              ))}
            </div>
          </section>
        )}

        {/* Membres */}
        {regularMembers.length > 0 && (
          <section>
            <SectionHeader 
              title="Membres" 
              action={
                <Badge variant="secondary">{regularMembers.length}</Badge>
              }
            />
            <div className="space-y-2">
              {regularMembers.map(member => (
                <MemberCard
                  key={member.id}
                  member={member}
                  onClick={() => setSelectedMember(member)}
                />
              ))}
            </div>
          </section>
        )}

        {filteredMembers.length === 0 && (
          <div className="text-center py-12">
            <Users className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground">Aucun membre trouvé</p>
          </div>
        )}
      </div>

      {/* Modal détail membre */}
      <Dialog open={!!selectedMember} onOpenChange={() => setSelectedMember(null)}>
        <DialogContent className="max-w-md mx-4 max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3">
              {selectedMember && (
                <>
                  <MemberAvatar member={selectedMember} size="lg" />
                  <div>
                    <span className="block">
                      {selectedMember.firstName} {selectedMember.lastName}
                    </span>
                    <Badge className="mt-1 text-xs">
                      {getRoleLabel(selectedMember.role)}
                    </Badge>
                  </div>
                </>
              )}
            </DialogTitle>
          </DialogHeader>

          {selectedMember && (
            <div className="space-y-4">
              {/* Informations de base (visibles par tous) */}
              <div className="space-y-3">
                <div className="flex items-center gap-3 text-sm">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  <span>{selectedMember.phone}</span>
                </div>
                {selectedMember.email && (
                  <div className="flex items-center gap-3 text-sm">
                    <Mail className="h-4 w-4 text-muted-foreground" />
                    <span>{selectedMember.email}</span>
                  </div>
                )}
                <div className="flex items-center gap-3 text-sm">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span>Membre depuis {formatDate(selectedMember.dateAdhesion)}</span>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <Wallet className="h-4 w-4 text-muted-foreground" />
                  <span>Position tontine : #{selectedMember.positionTontineHebdo}</span>
                </div>
              </div>

              {/* Informations financières (Admin uniquement) */}
              {canViewFullDetails ? (
                <>
                  <div className="border-t pt-4">
                    <h4 className="font-medium mb-3">Soldes personnels</h4>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-muted rounded-lg p-3">
                        <p className="text-xs text-muted-foreground">Banque Scolaire</p>
                        <p className="font-semibold text-primary">
                          {formatCurrency(selectedMember.soldeScolaire)}
                        </p>
                      </div>
                      <div className="bg-muted rounded-lg p-3">
                        <p className="text-xs text-muted-foreground">Banque Annuelle</p>
                        <p className="font-semibold text-primary">
                          {formatCurrency(selectedMember.soldeAnnuelle)}
                        </p>
                      </div>
                      <div className="bg-primary/10 rounded-lg p-3">
                        <p className="text-xs text-muted-foreground flex items-center gap-1">
                          <Heart className="h-3 w-3" /> Caisse Secours
                        </p>
                        <p className="font-semibold text-primary">
                          {formatCurrency(selectedMember.soldeSecours)}
                        </p>
                      </div>
                      <div className="bg-accent/10 rounded-lg p-3">
                        <p className="text-xs text-muted-foreground flex items-center gap-1">
                          <AlertTriangle className="h-3 w-3" /> Sanctions
                        </p>
                        <p className="font-semibold text-accent">
                          {formatCurrency(selectedMember.totalSanctions)}
                        </p>
                      </div>
                    </div>
                  </div>

                  <MemberTransactionHistory memberId={selectedMember.id} />
                </>
              ) : (
                <div className="border-t pt-4">
                  <div className="flex items-center justify-center gap-2 py-6 text-muted-foreground">
                    <Lock className="h-5 w-5" />
                    <p className="text-sm">Informations financières réservées aux administrateurs</p>
                  </div>
                </div>
              )}
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setSelectedMember(null)}>
              Fermer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

// Composant pour l'historique des transactions d'un membre
const MemberTransactionHistory = ({ memberId }: { memberId: string }) => {
  const { data: transactions = [] } = useMemberBankTransactions(memberId);
  const { data: loans = [] } = useMemberLoans(memberId);

  const recentTransactions = transactions.slice(0, 5);
  const activeLoans = loans.filter(l => !l.isRembourse);

  return (
    <div className="space-y-4">
      {/* Emprunts en cours */}
      {activeLoans.length > 0 && (
        <div>
          <h4 className="font-medium mb-2 flex items-center gap-2">
            <CreditCard className="h-4 w-4 text-primary" />
            Emprunts en cours
          </h4>
          <div className="space-y-2">
            {activeLoans.map(loan => (
              <Card key={loan.id} className="bg-accent/10">
                <CardContent className="p-3">
                  <div className="flex justify-between">
                    <div>
                      <p className="text-sm font-medium">
                        Emprunt {loan.bankType === 'scolaire' ? 'Scolaire' : 'Annuel'}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Remboursement le {formatDateShort(loan.dateRemboursement)}
                      </p>
                    </div>
                    <p className="text-sm font-bold text-accent">
                      {formatCurrency(loan.montantARembourser)}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Transactions récentes */}
      <div>
        <h4 className="font-medium mb-2 flex items-center gap-2">
          <Wallet className="h-4 w-4 text-primary" />
          Transactions récentes
        </h4>
        {recentTransactions.length > 0 ? (
          <div className="space-y-1">
            {recentTransactions.map(tx => (
              <div key={tx.id} className="flex items-center justify-between py-2 border-b last:border-0">
                <div className="flex items-center gap-2">
                  <div className={cn(
                    'p-1 rounded-full',
                    tx.type === 'depot' ? 'bg-primary/10' : 'bg-accent/10'
                  )}>
                    {tx.type === 'depot' ? (
                      <ArrowDownLeft className="h-3 w-3 text-primary" />
                    ) : (
                      <ArrowUpRight className="h-3 w-3 text-accent" />
                    )}
                  </div>
                  <div>
                    <p className="text-xs font-medium capitalize">
                      Banque {tx.bankType}
                    </p>
                    <p className="text-[10px] text-muted-foreground">
                      {formatDateShort(tx.date)}
                    </p>
                  </div>
                </div>
                <p className={cn(
                  'text-xs font-semibold',
                  tx.type === 'depot' ? 'text-primary' : 'text-accent'
                )}>
                  {tx.type === 'depot' ? '+' : '-'}{formatCurrency(tx.montant)}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-center text-muted-foreground text-sm py-4">
            Aucune transaction
          </p>
        )}
      </div>
    </div>
  );
};

export default MembresPage;
