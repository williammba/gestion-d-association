import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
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
import { 
  members, 
  getRoleLabel, 
  formatDate, 
  formatCurrency 
} from '@/data/mockData';
import { Member } from '@/types';
import { 
  Search, 
  Users, 
  Phone, 
  Mail, 
  Calendar,
  Wallet,
  X
} from 'lucide-react';

const MembresPage = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);

  const filteredMembers = members.filter(member => {
    const fullName = `${member.firstName} ${member.lastName}`.toLowerCase();
    return fullName.includes(searchQuery.toLowerCase());
  });

  // Grouper par rôle
  const bureauMembers = filteredMembers.filter(m => 
    ['president', 'vice-president', 'tresorier', 'tresorier-adjoint', 'secretaire', 'secretaire-adjoint', 'commissaire'].includes(m.role)
  );
  const regularMembers = filteredMembers.filter(m => m.role === 'membre');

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
        <DialogContent className="max-w-md mx-4">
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
                </div>
              </div>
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

export default MembresPage;
