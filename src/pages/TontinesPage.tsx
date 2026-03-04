import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog';
import { SectionHeader } from '@/components/SectionHeader';
import { MemberAvatar } from '@/components/MemberAvatar';
import { useAuth } from '@/contexts/AuthContext';
import { useMembers } from '@/hooks/useMembers';
import { useTontineMembers, useAddTontineMembers, useShuffleTontinePositions } from '@/hooks/useTontineMembers';
import { 
  tontines, 
  tontinePayments,
  getMemberById,
  getMemberFullName,
  formatCurrency 
} from '@/data/mockData';
import { 
  Wallet, 
  TrendingUp, 
  Users, 
  Calendar,
  CheckCircle2,
  Clock,
  AlertCircle,
  UserPlus,
  Shuffle,
  Plus
} from 'lucide-react';

const TontinesPage = () => {
  const { isAdmin } = useAuth();
  const { data: allMembers = [] } = useMembers();
  const [activeTab, setActiveTab] = useState('hebdomadaire');
  const [showAddMembersModal, setShowAddMembersModal] = useState(false);
  const [selectedMemberIds, setSelectedMemberIds] = useState<string[]>([]);
  const [currentTontineId, setCurrentTontineId] = useState('');

  const tontineHebdo = tontines.find(t => t.type === 'hebdomadaire');
  const tontinePresence = tontines.find(t => t.type === 'presence');

  const currentTontine = activeTab === 'hebdomadaire' ? tontineHebdo : tontinePresence;

  const { data: tontineMembers = [] } = useTontineMembers(currentTontineId || currentTontine?.id || '');
  const addTontineMembers = useAddTontineMembers();
  const shufflePositions = useShuffleTontinePositions();

  // Use mock data members for display since tontine_members may be empty
  const members = allMembers.length > 0 ? allMembers : [];

  const ordrePassage = members
    .sort((a, b) => a.positionTontineHebdo - b.positionTontineHebdo)
    .map(m => ({
      ...m,
      tontineStatus: m.positionTontineHebdo < (currentTontine?.cycleActuel || 0) 
        ? 'passed' as const
        : m.positionTontineHebdo === (currentTontine?.cycleActuel || 0)
          ? 'current' as const
          : 'upcoming' as const
    }));

  const currentWeekPayments = tontinePayments.filter(
    p => p.tontineId === 't1' && p.semaine === (tontineHebdo?.cycleActuel || 0)
  );

  const existingMemberIds = tontineMembers.map(tm => tm.memberId);
  const availableMembers = allMembers.filter(m => !existingMemberIds.includes(m.id) && m.status === 'actif');

  const handleOpenAddMembers = (tontineId: string) => {
    setCurrentTontineId(tontineId);
    setSelectedMemberIds([]);
    setShowAddMembersModal(true);
  };

  const handleToggleMember = (memberId: string) => {
    setSelectedMemberIds(prev => 
      prev.includes(memberId) 
        ? prev.filter(id => id !== memberId) 
        : [...prev, memberId]
    );
  };

  const handleSelectAll = () => {
    if (selectedMemberIds.length === availableMembers.length) {
      setSelectedMemberIds([]);
    } else {
      setSelectedMemberIds(availableMembers.map(m => m.id));
    }
  };

  const handleAddSelected = async () => {
    if (selectedMemberIds.length === 0 || !currentTontineId) return;
    await addTontineMembers.mutateAsync({ tontineId: currentTontineId, memberIds: selectedMemberIds });
    setShowAddMembersModal(false);
  };

  const handleShuffle = async () => {
    if (!currentTontineId && currentTontine?.id) {
      await shufflePositions.mutateAsync(currentTontine.id);
    } else if (currentTontineId) {
      await shufflePositions.mutateAsync(currentTontineId);
    }
  };

  return (
    <div className="min-h-screen pb-20">
      <div className="bg-primary px-4 pt-6 pb-4">
        <h1 className="text-xl font-bold text-primary-foreground mb-2">Tontines</h1>
        <p className="text-sm text-primary-foreground/80">
          Gestion des cotisations et cycles
        </p>
      </div>

      <div className="px-4 py-4">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="w-full grid grid-cols-2">
            <TabsTrigger value="hebdomadaire" className="flex items-center gap-1">
              <TrendingUp className="h-4 w-4" />
              Hebdomadaire
            </TabsTrigger>
            <TabsTrigger value="presence" className="flex items-center gap-1">
              <Users className="h-4 w-4" />
              Présence
            </TabsTrigger>
          </TabsList>

          <TabsContent value="hebdomadaire" className="space-y-4 mt-4">
            {tontineHebdo && (
              <>
                {/* Stats */}
                <Card>
                  <CardContent className="p-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs text-muted-foreground">Cotisation min.</p>
                        <p className="text-lg font-bold text-foreground">
                          {formatCurrency(tontineHebdo.montantCotisation)}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Total collecté</p>
                        <p className="text-lg font-bold text-primary">
                          {formatCurrency(tontineHebdo.totalCollecte)}
                        </p>
                      </div>
                    </div>
                    
                    <div className="mt-3">
                      <Badge variant="outline" className="text-xs">
                        Taux {tontineHebdo.rateType === 'variable' ? 'variable' : 'unique'}
                      </Badge>
                    </div>
                    
                    <div className="mt-4">
                      <div className="flex justify-between text-sm mb-2">
                        <span className="text-muted-foreground">Cycle en cours</span>
                        <span className="font-medium">
                          Semaine {tontineHebdo.cycleActuel}/{tontineHebdo.totalCycles}
                        </span>
                      </div>
                      <Progress 
                        value={(tontineHebdo.cycleActuel / tontineHebdo.totalCycles) * 100} 
                        className="h-3"
                      />
                    </div>
                  </CardContent>
                </Card>

                {/* Admin actions */}
                {isAdmin && (
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" onClick={() => handleOpenAddMembers(tontineHebdo.id)}>
                      <UserPlus className="h-4 w-4 mr-1" />
                      Ajouter membres
                    </Button>
                    <Button size="sm" variant="outline" onClick={handleShuffle}>
                      <Shuffle className="h-4 w-4 mr-1" />
                      Tirage au sort
                    </Button>
                  </div>
                )}

                {/* Prochain bénéficiaire */}
                {getMemberById(tontineHebdo.prochainBeneficiaire) && (
                  <Card className="border-primary">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-primary" />
                        Prochain bénéficiaire
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <div className="flex items-center gap-3">
                        <MemberAvatar 
                          member={getMemberById(tontineHebdo.prochainBeneficiaire)!} 
                          size="lg" 
                        />
                        <div>
                          <p className="font-semibold">
                            {getMemberFullName(getMemberById(tontineHebdo.prochainBeneficiaire)!)}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            Position #{getMemberById(tontineHebdo.prochainBeneficiaire)?.positionTontineHebdo}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Cotisations de la semaine */}
                <section>
                  <SectionHeader 
                    title="Cotisations cette semaine" 
                    icon={Wallet}
                    action={
                      <Badge variant="secondary">
                        {currentWeekPayments.filter(p => p.isPaid).length}/{currentWeekPayments.length}
                      </Badge>
                    }
                  />
                  <Card>
                    <CardContent className="p-0">
                      {currentWeekPayments.slice(0, 5).map((payment, idx) => {
                        const member = getMemberById(payment.memberId);
                        if (!member) return null;
                        return (
                          <div 
                            key={payment.id}
                            className={`flex items-center justify-between p-3 ${
                              idx < currentWeekPayments.length - 1 ? 'border-b' : ''
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <MemberAvatar member={member} size="sm" />
                              <span className="text-sm font-medium">
                                {member.firstName} {member.lastName}
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-semibold">
                                {formatCurrency(payment.montant)}
                              </span>
                              {payment.isPaid ? (
                                <CheckCircle2 className="h-4 w-4 text-primary" />
                              ) : (
                                <Clock className="h-4 w-4 text-muted-foreground" />
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </CardContent>
                  </Card>
                </section>

                {/* Ordre de passage */}
                <section>
                  <SectionHeader title="Ordre de passage" icon={Users} />
                  <Card>
                    <CardContent className="p-0 max-h-[300px] overflow-y-auto">
                      {ordrePassage.map((member, idx) => (
                        <div 
                          key={member.id}
                          className={`flex items-center justify-between p-3 ${
                            idx < ordrePassage.length - 1 ? 'border-b' : ''
                          } ${member.tontineStatus === 'current' ? 'bg-primary/5' : ''}`}
                        >
                          <div className="flex items-center gap-3">
                            <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                              member.tontineStatus === 'passed' 
                                ? 'bg-primary text-primary-foreground' 
                                : member.tontineStatus === 'current'
                                  ? 'bg-secondary text-secondary-foreground'
                                  : 'bg-muted text-muted-foreground'
                            }`}>
                              {member.positionTontineHebdo}
                            </div>
                            <MemberAvatar member={member} size="sm" />
                            <span className="text-sm font-medium">
                              {member.firstName} {member.lastName}
                            </span>
                          </div>
                          {member.tontineStatus === 'passed' && (
                            <Badge variant="secondary" className="text-xs">Reçu</Badge>
                          )}
                          {member.tontineStatus === 'current' && (
                            <Badge className="text-xs bg-secondary text-secondary-foreground">En cours</Badge>
                          )}
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                </section>
              </>
            )}
          </TabsContent>

          <TabsContent value="presence" className="space-y-4 mt-4">
            {tontinePresence && (
              <>
                <Card>
                  <CardContent className="p-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs text-muted-foreground">Cotisation fixe</p>
                        <p className="text-lg font-bold text-foreground">
                          {formatCurrency(tontinePresence.montantCotisation)}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Total collecté</p>
                        <p className="text-lg font-bold text-primary">
                          {formatCurrency(tontinePresence.totalCollecte)}
                        </p>
                      </div>
                    </div>
                    
                    <div className="mt-4">
                      <div className="flex justify-between text-sm mb-2">
                        <span className="text-muted-foreground">Séances effectuées</span>
                        <span className="font-medium">
                          {tontinePresence.cycleActuel}/{tontinePresence.totalCycles}
                        </span>
                      </div>
                      <Progress 
                        value={(tontinePresence.cycleActuel / tontinePresence.totalCycles) * 100} 
                        className="h-3"
                      />
                    </div>
                  </CardContent>
                </Card>

                {isAdmin && (
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" onClick={() => handleOpenAddMembers(tontinePresence.id)}>
                      <UserPlus className="h-4 w-4 mr-1" />
                      Ajouter membres
                    </Button>
                  </div>
                )}

                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm flex items-center gap-2">
                      <AlertCircle className="h-4 w-4 text-secondary-foreground" />
                      Règles de la tontine de présence
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <ul className="text-sm text-muted-foreground space-y-2">
                      <li className="flex items-start gap-2">
                        <span className="text-primary">•</span>
                        Cotisation de {formatCurrency(2000)} par membre présent
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-primary">•</span>
                        Attribution au membre le plus ancien présent
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-primary">•</span>
                        Un membre ne peut recevoir qu'une fois par cycle
                      </li>
                    </ul>
                  </CardContent>
                </Card>

                {getMemberById(tontinePresence.prochainBeneficiaire) && (
                  <Card className="border-secondary">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm flex items-center gap-2">
                        <Users className="h-4 w-4 text-secondary-foreground" />
                        Prochain bénéficiaire potentiel
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <div className="flex items-center gap-3">
                        <MemberAvatar 
                          member={getMemberById(tontinePresence.prochainBeneficiaire)!} 
                          size="lg" 
                        />
                        <div>
                          <p className="font-semibold">
                            {getMemberFullName(getMemberById(tontinePresence.prochainBeneficiaire)!)}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            Si présent à la prochaine séance
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </>
            )}
          </TabsContent>
        </Tabs>
      </div>

      {/* Modal Ajouter membres à la tontine */}
      <Dialog open={showAddMembersModal} onOpenChange={setShowAddMembersModal}>
        <DialogContent className="max-w-md mx-4 max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <UserPlus className="h-5 w-5 text-primary" />
              Ajouter des membres
            </DialogTitle>
            <DialogDescription>
              Sélectionnez les membres à ajouter à la tontine
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-3">
            {/* Select all */}
            <div className="flex items-center justify-between p-2 bg-muted/30 rounded-lg">
              <label className="text-sm font-medium cursor-pointer flex items-center gap-2">
                <Checkbox 
                  checked={selectedMemberIds.length === availableMembers.length && availableMembers.length > 0}
                  onCheckedChange={handleSelectAll}
                />
                Sélectionner tous ({availableMembers.length})
              </label>
              <Badge variant="secondary">{selectedMemberIds.length} sélectionné(s)</Badge>
            </div>

            {/* Member list */}
            <div className="space-y-2 max-h-[400px] overflow-y-auto">
              {availableMembers.map(member => (
                <label 
                  key={member.id} 
                  className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/30 cursor-pointer"
                >
                  <Checkbox 
                    checked={selectedMemberIds.includes(member.id)}
                    onCheckedChange={() => handleToggleMember(member.id)}
                  />
                  <MemberAvatar member={member} size="sm" />
                  <div>
                    <p className="text-sm font-medium">{member.firstName} {member.lastName}</p>
                    <p className="text-xs text-muted-foreground">{member.phone}</p>
                  </div>
                </label>
              ))}
              {availableMembers.length === 0 && (
                <p className="text-center text-muted-foreground py-4 text-sm">
                  Tous les membres sont déjà dans cette tontine
                </p>
              )}
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setShowAddMembersModal(false)}>Annuler</Button>
            <Button onClick={handleAddSelected} disabled={selectedMemberIds.length === 0}>
              <Plus className="h-4 w-4 mr-1" />
              Ajouter {selectedMemberIds.length} membre(s)
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default TontinesPage;
