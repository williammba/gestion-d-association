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
import { Member, MemberStatus, getStatusLabel, getStatusColor } from '@/types';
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
  Lock,
  MapPin,
  Filter
} from 'lucide-react';
import { cn } from '@/lib/utils';

const MembresPage = () => {
  const { isAdmin, currentMember } = useAuth();
  const { data: members = [] } = useMembers();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);
  const [statusFilter, setStatusFilter] = useState<MemberStatus | 'all'>('all');

  const filteredMembers = members.filter(member => {
    const fullName = `${member.firstName} ${member.lastName}`.toLowerCase();
    const matchesSearch = fullName.includes(searchQuery.toLowerCase());
    const memberStatus = member.status || 'actif';
    const matchesStatus = statusFilter === 'all' || memberStatus === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const bureauMembers = filteredMembers.filter(m => 
    ['president', 'vice-president', 'tresorier', 'tresorier-adjoint', 'secretaire', 'secretaire-adjoint', 'commissaire', 'commissaire-adjoint', 'senseur', 'vice-senseur'].includes(m.role)
  );
  const regularMembers = filteredMembers.filter(m => m.role === 'membre');

  const canViewFullDetails = isAdmin || selectedMember?.id === currentMember?.id;

  const statusCounts = {
    all: members.length,
    actif: members.filter(m => (m.status || 'actif') === 'actif').length,
    inactif: members.filter(m => m.status === 'inactif').length,
    demissionnaire: members.filter(m => m.status === 'demissionnaire').length,
    decede: members.filter(m => m.status === 'decede').length,
  };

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
        {/* Stats + Filtres de statut */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {(['all', 'actif', 'inactif', 'demissionnaire', 'decede'] as const).map(status => (
            <Button
              key={status}
              variant={statusFilter === status ? 'default' : 'outline'}
              size="sm"
              className="flex-shrink-0 text-xs"
              onClick={() => setStatusFilter(status)}
            >
              {status === 'all' ? 'Tous' : getStatusLabel(status as MemberStatus)}
              <Badge variant="secondary" className="ml-1.5 text-[10px] px-1.5 py-0">
                {statusCounts[status]}
              </Badge>
            </Button>
          ))}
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
                    <div className="flex items-center gap-2 mt-1">
                      <Badge className="text-xs">
                        {getRoleLabel(selectedMember.role)}
                      </Badge>
                      <Badge className={cn("text-xs border-0", getStatusColor(selectedMember.status))}>
                        {getStatusLabel(selectedMember.status)}
                      </Badge>
                    </div>
                  </div>
                </>
              )}
            </DialogTitle>
          </DialogHeader>

          {selectedMember && (
            <div className="space-y-4">
              {/* Informations de base */}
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
                {selectedMember.location && (
                  <div className="flex items-center gap-3 text-sm">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    <span>{selectedMember.location}</span>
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

              {/* Informations financières */}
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

  // Filter to last 12 months
  const twelveMonthsAgo = new Date();
  twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 12);
  const cutoff = twelveMonthsAgo.toISOString().split('T')[0];

  const recentTransactions = transactions.filter(tx => tx.date >= cutoff).slice(0, 10);
  const activeLoans = loans.filter(l => !l.isRembourse);

  return (
    <div className="space-y-4">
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

      <div>
        <h4 className="font-medium mb-2 flex items-center gap-2">
          <Wallet className="h-4 w-4 text-primary" />
          Transactions (12 mois)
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
