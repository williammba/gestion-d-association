import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from '@/components/ui/select';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription,
} from '@/components/ui/dialog';
import { SectionHeader } from '@/components/SectionHeader';
import { MemberAvatar } from '@/components/MemberAvatar';
import { useAuth } from '@/contexts/AuthContext';
import { useMembers } from '@/hooks/useMembers';
import { useTontines, useCreateTontine, useUpdateTontine, useDeleteTontine } from '@/hooks/useTontines';
import { useTontineMembers, useAddTontineMembers, useRemoveTontineMember, useShuffleTontinePositions, useUpdateTontineMemberPosition } from '@/hooks/useTontineMembers';
import { useTontinePayments, useAddTontinePayment, useUpdateTontinePayment, useDeleteTontinePayment } from '@/hooks/useTontinePayments';
import { formatCurrency, formatDateShort } from '@/data/mockData';
import { cn } from '@/lib/utils';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useQueryClient } from '@tanstack/react-query';
import {
  Wallet, TrendingUp, Users, Calendar, CheckCircle2, Clock,
  UserPlus, Shuffle, Plus, Trash2, Edit, ArrowUp, ArrowDown,
  ChevronRight, X, Save
} from 'lucide-react';

const TontinesPage = () => {
  const { isAdmin } = useAuth();
  const queryClient = useQueryClient();
  const { data: allMembers = [] } = useMembers();
  const { data: tontines = [] } = useTontines();
  const createTontine = useCreateTontine();
  const updateTontine = useUpdateTontine();
  const deleteTontine = useDeleteTontine();

  const [selectedTontineId, setSelectedTontineId] = useState<string | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showEditDateFin, setShowEditDateFin] = useState(false);
  const [showAddMembers, setShowAddMembers] = useState(false);
  const [showCotisationModal, setShowCotisationModal] = useState(false);
  const [showBeneficiaireModal, setShowBeneficiaireModal] = useState(false);

  const [createForm, setCreateForm] = useState({
    name: '', type: 'hebdomadaire', rateType: 'unique',
    montantCotisation: '', totalCycles: '', dateDebut: '', dateFin: '',
  });

  const [editDateFin, setEditDateFin] = useState('');
  const [selectedMemberIds, setSelectedMemberIds] = useState<string[]>([]);

  // Cotisation
  const [cotisationMemberId, setCotisationMemberId] = useState('');
  const [cotisationMontant, setCotisationMontant] = useState('');
  const [cotisationSemaine, setCotisationSemaine] = useState('');

  // Beneficiaire
  const [beneficiaireId, setBeneficiaireId] = useState('');
  const [beneficiaireDate, setBeneficiaireDate] = useState('');

  const selectedTontine = tontines.find(t => t.id === selectedTontineId);
  const { data: tontineMembers = [] } = useTontineMembers(selectedTontineId || '');
  const { data: payments = [] } = useTontinePayments(selectedTontineId || '');
  const addMembers = useAddTontineMembers();
  const removeMember = useRemoveTontineMember();
  const shufflePositions = useShuffleTontinePositions();
  const updatePosition = useUpdateTontineMemberPosition();
  const addPayment = useAddTontinePayment();
  const updatePayment = useUpdateTontinePayment();
  const deletePayment = useDeleteTontinePayment();

  const activeMembers = allMembers.filter(m => m.status === 'actif');
  const existingMemberIds = tontineMembers.map(tm => tm.memberId);
  const availableMembers = activeMembers.filter(m => !existingMemberIds.includes(m.id));

  const currentSemaine = selectedTontine?.cycleActuel || 1;
  const currentPayments = payments.filter(p => p.semaine === currentSemaine);

  // Sort tontine members: received first (by date_reception desc), then by position
  const sortedTontineMembers = [...tontineMembers].sort((a, b) => {
    if (a.hasReceived && !b.hasReceived) return -1;
    if (!a.hasReceived && b.hasReceived) return 1;
    if (a.hasReceived && b.hasReceived) {
      // Sort by date_reception desc (most recent first)
      const dateA = (a as any).dateReception || '';
      const dateB = (b as any).dateReception || '';
      return dateB.localeCompare(dateA);
    }
    return a.position - b.position;
  });

  const prochainBeneficiaire = selectedTontine?.prochainBeneficiaireId
    ? allMembers.find(m => m.id === selectedTontine.prochainBeneficiaireId)
    : null;

  // Calculate total collected for current cycle
  const currentCycleTotal = currentPayments.reduce((sum, p) => sum + p.montant, 0);

  // Members who already paid in current cycle
  const paidMemberIdsInCycle = currentPayments.map(p => p.memberId);

  // For cotisation form: only show members who haven't paid this cycle
  const cotisationEligibleMembers = tontineMembers.filter(tm => !paidMemberIdsInCycle.includes(tm.memberId));

  // Check if member has paid all previous cycles before allowing current cycle payment
  const canPayCurrentCycle = (memberId: string) => {
    for (let cycle = 1; cycle < currentSemaine; cycle++) {
      const hasPaid = payments.some(p => p.memberId === memberId && p.semaine === cycle);
      if (!hasPaid) return false;
    }
    return true;
  };

  // Pre-fill montant for taux unique
  useEffect(() => {
    if (showCotisationModal && selectedTontine?.rateType === 'unique') {
      setCotisationMontant(String(selectedTontine.montantCotisation));
    }
  }, [showCotisationModal, selectedTontine]);

  const handleCreate = async () => {
    await createTontine.mutateAsync({
      name: createForm.name,
      type: createForm.type,
      rateType: createForm.rateType,
      montantCotisation: Number(createForm.montantCotisation),
      totalCycles: Number(createForm.totalCycles),
      dateDebut: createForm.dateDebut,
      dateFin: createForm.dateFin || undefined,
    });
    setShowCreateModal(false);
    setCreateForm({ name: '', type: 'hebdomadaire', rateType: 'unique', montantCotisation: '', totalCycles: '', dateDebut: '', dateFin: '' });
  };

  const handleDelete = async () => {
    if (!selectedTontineId) return;
    await deleteTontine.mutateAsync(selectedTontineId);
    setShowDeleteConfirm(false);
    setSelectedTontineId(null);
  };

  const handleSaveDateFin = async () => {
    if (!selectedTontineId) return;
    await updateTontine.mutateAsync({ id: selectedTontineId, updates: { dateFin: editDateFin } });
    setShowEditDateFin(false);
  };

  const handleAddSelected = async () => {
    if (!selectedTontineId || selectedMemberIds.length === 0) return;
    await addMembers.mutateAsync({ tontineId: selectedTontineId, memberIds: selectedMemberIds });
    setShowAddMembers(false);
    setSelectedMemberIds([]);
  };

  const handleToggleMember = (memberId: string) => {
    setSelectedMemberIds(prev => prev.includes(memberId) ? prev.filter(id => id !== memberId) : [...prev, memberId]);
  };

  const handleSelectAll = () => {
    setSelectedMemberIds(prev => prev.length === availableMembers.length ? [] : availableMembers.map(m => m.id));
  };

  const handleShuffle = async () => {
    if (!selectedTontineId) return;
    await shufflePositions.mutateAsync(selectedTontineId);
  };

  const handleToggleReceived = async (tm: any) => {
    const newReceived = !tm.hasReceived;
    const today = new Date().toISOString().split('T')[0];
    
    // Calculate total received for this cycle
    const cycleNumber = tm.position; // position = cycle number
    const cyclePayments = payments.filter(p => p.semaine === cycleNumber);
    const totalReceived = cyclePayments.reduce((sum, p) => sum + p.montant, 0);

    const { error } = await supabase
      .from('tontine_members')
      .update({
        has_received: newReceived,
        date_reception: newReceived ? today : null,
      } as any)
      .eq('id', tm.id);
    
    if (error) {
      toast.error('Erreur: ' + error.message);
      return;
    }

    // If marking as received, advance the cycle
    if (newReceived && selectedTontineId) {
      const newCycle = Math.min((selectedTontine?.cycleActuel || 1) + 1, selectedTontine?.totalCycles || 1);
      await updateTontine.mutateAsync({
        id: selectedTontineId,
        updates: { cycleActuel: newCycle },
      });
    }

    // If unmarking, go back one cycle
    if (!newReceived && selectedTontineId) {
      const newCycle = Math.max((selectedTontine?.cycleActuel || 1) - 1, 1);
      await updateTontine.mutateAsync({
        id: selectedTontineId,
        updates: { cycleActuel: newCycle },
      });
    }

    toast.success(newReceived ? 'Marqué comme reçu' : 'Marqué comme non reçu');
    queryClient.invalidateQueries({ queryKey: ['tontine_members'] });
    queryClient.invalidateQueries({ queryKey: ['tontines'] });
  };

  const handleMovePosition = async (tm: any, direction: 'up' | 'down') => {
    const unreceived = sortedTontineMembers.filter(m => !m.hasReceived);
    const idx = unreceived.findIndex(m => m.id === tm.id);
    const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (swapIdx < 0 || swapIdx >= unreceived.length) return;

    const other = unreceived[swapIdx];
    await updatePosition.mutateAsync({ id: tm.id, position: other.position });
    await updatePosition.mutateAsync({ id: other.id, position: tm.position });
  };

  const handleAddCotisation = async () => {
    if (!selectedTontineId || !cotisationMemberId || !cotisationMontant) return;
    
    const targetSemaine = Number(cotisationSemaine) || currentSemaine;
    
    // Validate sequential cycle payment
    if (!canPayCurrentCycle(cotisationMemberId) && targetSemaine === currentSemaine) {
      toast.error('Ce membre n\'a pas cotisé aux cycles précédents');
      return;
    }

    await addPayment.mutateAsync({
      tontineId: selectedTontineId,
      memberId: cotisationMemberId,
      montant: Number(cotisationMontant),
      semaine: targetSemaine,
      date: new Date().toISOString().split('T')[0],
      isPaid: true,
    });

    // Update total collecte
    const newTotal = (selectedTontine?.totalCollecte || 0) + Number(cotisationMontant);
    await updateTontine.mutateAsync({
      id: selectedTontineId,
      updates: { totalCollecte: newTotal },
    });

    setShowCotisationModal(false);
    setCotisationMemberId('');
    setCotisationMontant('');
    setCotisationSemaine('');
  };

  const handleSaveBeneficiaire = async () => {
    if (!selectedTontineId) return;
    await updateTontine.mutateAsync({
      id: selectedTontineId,
      updates: {
        prochainBeneficiaireId: beneficiaireId || null,
        prochainBeneficiaireDate: beneficiaireDate || null,
      },
    });
    setShowBeneficiaireModal(false);
  };

  const getTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      'hebdomadaire': 'Hebdomadaire',
      'presence': 'Présence',
      'mensuelle': 'Mensuelle',
    };
    return labels[type] || type;
  };

  // Get total received by a member across all their cycles
  const getMemberReceivedTotal = (memberId: string) => {
    // Sum all payments for cycles where this member was the beneficiary
    const tm = tontineMembers.find(m => m.memberId === memberId);
    if (!tm || !tm.hasReceived) return 0;
    const cyclePayments = payments.filter(p => p.semaine === tm.position);
    return cyclePayments.reduce((sum, p) => sum + p.montant, 0);
  };

  // List view when no tontine selected
  if (!selectedTontineId) {
    return (
      <div className="min-h-screen pb-20">
        <div className="bg-primary px-4 pt-6 pb-4">
          <h1 className="text-xl font-bold text-primary-foreground mb-2">Tontines</h1>
          <p className="text-sm text-primary-foreground/80">Gestion des cotisations et cycles</p>
        </div>

        <div className="px-4 py-4 space-y-4">
          {isAdmin && (
            <Button onClick={() => setShowCreateModal(true)} className="w-full">
              <Plus className="h-4 w-4 mr-2" />
              Créer une tontine
            </Button>
          )}

          {tontines.length === 0 ? (
            <div className="text-center py-12">
              <Wallet className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground">Aucune tontine créée</p>
            </div>
          ) : (
            tontines.map(tontine => {
              const beneficiaire = tontine.prochainBeneficiaireId 
                ? allMembers.find(m => m.id === tontine.prochainBeneficiaireId) 
                : null;
              return (
                <Card key={tontine.id} className="cursor-pointer hover:shadow-md transition-shadow"
                  onClick={() => setSelectedTontineId(tontine.id)}>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-semibold text-foreground">{tontine.name}</h3>
                      <ChevronRight className="h-5 w-5 text-muted-foreground" />
                    </div>
                    <div className="flex flex-wrap gap-2 mb-3">
                      <Badge variant="outline">{getTypeLabel(tontine.type)}</Badge>
                      <Badge variant={tontine.rateType === 'variable' ? 'secondary' : 'default'} className="text-xs">
                        Taux {tontine.rateType}
                      </Badge>
                      {!tontine.isActive && <Badge variant="destructive">Terminée</Badge>}
                    </div>
                    {beneficiaire && (
                      <div className="flex items-center gap-2 mb-3 p-2 bg-primary/5 rounded-lg">
                        <MemberAvatar member={beneficiaire} size="sm" />
                        <div>
                          <p className="text-xs text-muted-foreground">Prochain bénéficiaire</p>
                          <p className="text-sm font-medium">{beneficiaire.firstName} {beneficiaire.lastName}</p>
                        </div>
                        {tontine.prochainBeneficiaireDate && (
                          <Badge variant="outline" className="ml-auto text-[10px]">
                            {formatDateShort(tontine.prochainBeneficiaireDate)}
                          </Badge>
                        )}
                      </div>
                    )}
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div>
                        <span className="text-muted-foreground">Cotisation : </span>
                        <span className="font-medium">{formatCurrency(tontine.montantCotisation)}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Collecté : </span>
                        <span className="font-medium text-primary">{formatCurrency(tontine.totalCollecte)}</span>
                      </div>
                    </div>
                    <Progress value={(tontine.cycleActuel / tontine.totalCycles) * 100} className="h-2 mt-3" />
                    <p className="text-xs text-muted-foreground mt-1">
                      Cycle {tontine.cycleActuel}/{tontine.totalCycles} • {tontine.dateDebut}{tontine.dateFin ? ` → ${tontine.dateFin}` : ''}
                    </p>
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>

        {/* Create Modal */}
        <Dialog open={showCreateModal} onOpenChange={setShowCreateModal}>
          <DialogContent className="max-w-md mx-4 max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Créer une tontine</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Nom</Label>
                <Input value={createForm.name} onChange={e => setCreateForm({ ...createForm, name: e.target.value })} placeholder="Tontine hebdomadaire" />
              </div>
              <div className="space-y-2">
                <Label>Type</Label>
                <Select value={createForm.type} onValueChange={v => setCreateForm({ ...createForm, type: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="presence">Présence</SelectItem>
                    <SelectItem value="hebdomadaire">Hebdomadaire</SelectItem>
                    <SelectItem value="mensuelle">Mensuelle</SelectItem>
                    <SelectItem value="autre">Autre</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {createForm.type === 'autre' && (
                <div className="space-y-2">
                  <Label>Nom personnalisé du type</Label>
                  <Input value={createForm.name} onChange={e => setCreateForm({ ...createForm, name: e.target.value })} />
                </div>
              )}
              <div className="space-y-2">
                <Label>Taux</Label>
                <Select value={createForm.rateType} onValueChange={v => setCreateForm({ ...createForm, rateType: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="unique">Taux unique</SelectItem>
                    <SelectItem value="variable">Taux variable</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label>Cotisation {createForm.rateType === 'unique' ? '' : 'min.'}</Label>
                  <Input type="number" value={createForm.montantCotisation} onChange={e => setCreateForm({ ...createForm, montantCotisation: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Nombre de cycles</Label>
                  <Input type="number" value={createForm.totalCycles} onChange={e => setCreateForm({ ...createForm, totalCycles: e.target.value })} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label>Date de début</Label>
                  <Input type="date" value={createForm.dateDebut} onChange={e => setCreateForm({ ...createForm, dateDebut: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Date de fin</Label>
                  <Input type="date" value={createForm.dateFin} onChange={e => setCreateForm({ ...createForm, dateFin: e.target.value })} />
                </div>
              </div>
            </div>
            <DialogFooter className="gap-2">
              <Button variant="outline" onClick={() => setShowCreateModal(false)}>Annuler</Button>
              <Button onClick={handleCreate} disabled={!createForm.name || !createForm.montantCotisation || !createForm.dateDebut || !createForm.totalCycles}>
                Créer
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    );
  }

  // Detail view
  return (
    <div className="min-h-screen pb-20">
      <div className="bg-primary px-4 pt-6 pb-4">
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" className="text-primary-foreground" onClick={() => setSelectedTontineId(null)}>
            <ArrowUp className="h-5 w-5 rotate-[-90deg]" />
          </Button>
          <div>
            <h1 className="text-xl font-bold text-primary-foreground">{selectedTontine?.name}</h1>
            <div className="flex gap-2 mt-1">
              <Badge className="bg-primary-foreground/20 text-primary-foreground border-0 text-xs">
                {getTypeLabel(selectedTontine?.type || '')}
              </Badge>
              <Badge className="bg-primary-foreground/20 text-primary-foreground border-0 text-xs">
                Taux {selectedTontine?.rateType}
              </Badge>
            </div>
          </div>
        </div>
      </div>

      <div className="px-4 py-4 space-y-4">
        {/* Stats */}
        <Card>
          <CardContent className="p-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-muted-foreground">Cotisation {selectedTontine?.rateType === 'unique' ? '' : 'min.'}</p>
                <p className="text-lg font-bold">{formatCurrency(selectedTontine?.montantCotisation || 0)}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Total collecté</p>
                <p className="text-lg font-bold text-primary">{formatCurrency(selectedTontine?.totalCollecte || 0)}</p>
              </div>
            </div>
            <Progress value={((selectedTontine?.cycleActuel || 0) / (selectedTontine?.totalCycles || 1)) * 100} className="h-3 mt-3" />
            <div className="flex justify-between text-xs text-muted-foreground mt-1">
              <span>Cycle {selectedTontine?.cycleActuel}/{selectedTontine?.totalCycles}</span>
              <span>{selectedTontine?.dateDebut}{selectedTontine?.dateFin ? ` → ${selectedTontine.dateFin}` : ''}</span>
            </div>
          </CardContent>
        </Card>

        {/* Admin actions */}
        {isAdmin && (
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="outline" onClick={() => setShowAddMembers(true)}>
              <UserPlus className="h-4 w-4 mr-1" /> Membres
            </Button>
            <Button size="sm" variant="outline" onClick={handleShuffle}>
              <Shuffle className="h-4 w-4 mr-1" /> Tirage
            </Button>
            <Button size="sm" variant="outline" onClick={() => {
              setCotisationSemaine(String(currentSemaine));
              setShowCotisationModal(true);
            }}>
              <Wallet className="h-4 w-4 mr-1" /> Cotisation
            </Button>
            <Button size="sm" variant="outline" onClick={() => {
              setEditDateFin(selectedTontine?.dateFin || '');
              setShowEditDateFin(true);
            }}>
              <Edit className="h-4 w-4 mr-1" /> Date fin
            </Button>
            <Button size="sm" variant="outline" onClick={() => {
              setBeneficiaireId(selectedTontine?.prochainBeneficiaireId || '');
              setBeneficiaireDate(selectedTontine?.prochainBeneficiaireDate || '');
              setShowBeneficiaireModal(true);
            }}>
              <Calendar className="h-4 w-4 mr-1" /> Bénéficiaire
            </Button>
            <Button size="sm" variant="destructive" onClick={() => setShowDeleteConfirm(true)}>
              <Trash2 className="h-4 w-4 mr-1" /> Supprimer
            </Button>
          </div>
        )}

        {/* Prochain bénéficiaire */}
        {prochainBeneficiaire && (
          <Card className="border-primary">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2">
                <Calendar className="h-4 w-4 text-primary" />
                Prochain bénéficiaire
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="flex items-center gap-3">
                <MemberAvatar member={prochainBeneficiaire} size="lg" />
                <div>
                  <p className="font-semibold">{prochainBeneficiaire.firstName} {prochainBeneficiaire.lastName}</p>
                  {selectedTontine?.prochainBeneficiaireDate && (
                    <p className="text-sm text-muted-foreground">
                      Prévu le {formatDateShort(selectedTontine.prochainBeneficiaireDate)}
                    </p>
                  )}
                  <p className="text-sm font-medium text-primary mt-1">
                    Collecté ce cycle : {formatCurrency(currentCycleTotal)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Cotisations this cycle */}
        <section>
          <SectionHeader title={`Cotisations - Cycle ${currentSemaine}`} icon={Wallet}
            action={
              <div className="flex items-center gap-2">
                <Badge variant="secondary">{currentPayments.length} cotisation(s)</Badge>
                <Badge variant="outline" className="text-primary">{formatCurrency(currentCycleTotal)}</Badge>
              </div>
            } />
          <Card>
            <CardContent className="p-0">
              {currentPayments.length > 0 ? currentPayments.map((payment, idx) => {
                const member = allMembers.find(m => m.id === payment.memberId);
                if (!member) return null;
                return (
                  <div key={payment.id} className={`flex items-center justify-between p-3 ${idx < currentPayments.length - 1 ? 'border-b' : ''}`}>
                    <div className="flex items-center gap-3">
                      <MemberAvatar member={member} size="sm" />
                      <div>
                        <span className="text-sm font-medium">{member.firstName} {member.lastName}</span>
                        <p className="text-[10px] text-muted-foreground">{formatDateShort(payment.date)}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-primary">{formatCurrency(payment.montant)}</span>
                      {isAdmin && (
                        <Button variant="ghost" size="sm" className="h-6 w-6 p-0 text-destructive"
                          onClick={() => deletePayment.mutateAsync(payment.id)}>
                          <X className="h-3 w-3" />
                        </Button>
                      )}
                    </div>
                  </div>
                );
              }) : (
                <p className="text-center text-muted-foreground text-sm py-4">Aucune cotisation ce cycle</p>
              )}
            </CardContent>
          </Card>
        </section>

        {/* Ordre de passage */}
        <section>
          <SectionHeader title="Ordre de passage" icon={Users}
            action={<Badge variant="secondary">{tontineMembers.length} membres</Badge>} />
          <Card>
            <CardContent className="p-0 max-h-[400px] overflow-y-auto">
              {sortedTontineMembers.map((tm, idx) => {
                const member = allMembers.find(m => m.id === tm.memberId);
                if (!member) return null;
                const unreceived = sortedTontineMembers.filter(m => !m.hasReceived);
                const isInUnreceived = !tm.hasReceived;
                const unreceivedIdx = unreceived.findIndex(m => m.id === tm.id);
                const receivedTotal = getMemberReceivedTotal(tm.memberId);
                
                return (
                  <div key={tm.id} className={cn(
                    'flex items-center justify-between p-3',
                    idx < sortedTontineMembers.length - 1 && 'border-b',
                    tm.hasReceived && 'bg-primary/5'
                  )}>
                    <div className="flex items-center gap-3">
                      <div className={cn(
                        'w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold',
                        tm.hasReceived ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
                      )}>
                        {tm.position}
                      </div>
                      <MemberAvatar member={member} size="sm" />
                      <div>
                        <span className="text-sm font-medium">{member.firstName} {member.lastName}</span>
                        {tm.hasReceived && (
                          <div className="space-y-0.5">
                            {(tm as any).dateReception && (
                              <p className="text-[10px] text-muted-foreground">
                                Reçu le {formatDateShort((tm as any).dateReception)}
                              </p>
                            )}
                            <p className="text-[10px] text-primary font-medium">
                              Cycle {tm.position} • {formatCurrency(receivedTotal)}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      {tm.hasReceived && <Badge variant="secondary" className="text-xs">Reçu</Badge>}
                      {isAdmin && (
                        <>
                          <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={() => handleToggleReceived(tm)}>
                            {tm.hasReceived ? <X className="h-3 w-3" /> : <CheckCircle2 className="h-3 w-3" />}
                          </Button>
                          {isInUnreceived && unreceivedIdx > 0 && (
                            <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={() => handleMovePosition(tm, 'up')}>
                              <ArrowUp className="h-3 w-3" />
                            </Button>
                          )}
                          {isInUnreceived && unreceivedIdx < unreceived.length - 1 && (
                            <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={() => handleMovePosition(tm, 'down')}>
                              <ArrowDown className="h-3 w-3" />
                            </Button>
                          )}
                          <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-destructive"
                            onClick={() => removeMember.mutateAsync(tm.id)}>
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
              {tontineMembers.length === 0 && (
                <p className="text-center text-muted-foreground text-sm py-6">Aucun membre dans cette tontine</p>
              )}
            </CardContent>
          </Card>
        </section>
      </div>

      {/* Add Members Modal */}
      <Dialog open={showAddMembers} onOpenChange={setShowAddMembers}>
        <DialogContent className="max-w-md mx-4 max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Ajouter des membres</DialogTitle>
            <DialogDescription>Sélectionnez les membres à ajouter</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-2 bg-muted/30 rounded-lg">
              <label className="text-sm font-medium cursor-pointer flex items-center gap-2">
                <Checkbox checked={selectedMemberIds.length === availableMembers.length && availableMembers.length > 0} onCheckedChange={handleSelectAll} />
                Sélectionner tous ({availableMembers.length})
              </label>
              <Badge variant="secondary">{selectedMemberIds.length} sélectionné(s)</Badge>
            </div>
            <div className="space-y-2 max-h-[400px] overflow-y-auto">
              {availableMembers.map(member => (
                <label key={member.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/30 cursor-pointer">
                  <Checkbox checked={selectedMemberIds.includes(member.id)} onCheckedChange={() => handleToggleMember(member.id)} />
                  <MemberAvatar member={member} size="sm" />
                  <span className="text-sm">{member.firstName} {member.lastName}</span>
                </label>
              ))}
              {availableMembers.length === 0 && <p className="text-center text-muted-foreground py-4 text-sm">Tous les membres sont déjà ajoutés</p>}
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setShowAddMembers(false)}>Annuler</Button>
            <Button onClick={handleAddSelected} disabled={selectedMemberIds.length === 0}>
              Ajouter {selectedMemberIds.length} membre(s)
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Cotisation Modal */}
      <Dialog open={showCotisationModal} onOpenChange={setShowCotisationModal}>
        <DialogContent className="max-w-sm mx-4">
          <DialogHeader>
            <DialogTitle>Enregistrer une cotisation</DialogTitle>
            <DialogDescription>Cycle {cotisationSemaine || currentSemaine}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Membre</Label>
              <Select value={cotisationMemberId} onValueChange={v => {
                setCotisationMemberId(v);
                // Check if can pay
                if (!canPayCurrentCycle(v)) {
                  toast.error('Ce membre doit d\'abord cotiser aux cycles précédents');
                }
              }}>
                <SelectTrigger><SelectValue placeholder="Sélectionner un membre" /></SelectTrigger>
                <SelectContent>
                  {cotisationEligibleMembers.map(tm => {
                    const m = allMembers.find(mem => mem.id === tm.memberId);
                    return m ? <SelectItem key={m.id} value={m.id}>{m.firstName} {m.lastName}</SelectItem> : null;
                  })}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Montant</Label>
              <Input type="number" value={cotisationMontant} onChange={e => setCotisationMontant(e.target.value)}
                readOnly={selectedTontine?.rateType === 'unique'}
                className={selectedTontine?.rateType === 'unique' ? 'bg-muted' : ''} />
              {selectedTontine?.rateType === 'unique' && (
                <p className="text-xs text-muted-foreground">Montant fixe pour cette tontine</p>
              )}
            </div>
            <div className="space-y-2">
              <Label>Cycle</Label>
              <Input type="number" value={cotisationSemaine} onChange={e => setCotisationSemaine(e.target.value)}
                placeholder={String(currentSemaine)} />
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => { setShowCotisationModal(false); setCotisationMemberId(''); setCotisationMontant(''); setCotisationSemaine(''); }}>Annuler</Button>
            <Button onClick={handleAddCotisation} disabled={!cotisationMemberId || !cotisationMontant}>Enregistrer</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Date Fin Modal */}
      <Dialog open={showEditDateFin} onOpenChange={setShowEditDateFin}>
        <DialogContent className="max-w-sm mx-4">
          <DialogHeader><DialogTitle>Modifier la date de fin</DialogTitle></DialogHeader>
          <div className="space-y-2">
            <Label>Nouvelle date de fin</Label>
            <Input type="date" value={editDateFin} onChange={e => setEditDateFin(e.target.value)} />
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setShowEditDateFin(false)}>Annuler</Button>
            <Button onClick={handleSaveDateFin}>Enregistrer</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Beneficiaire Modal */}
      <Dialog open={showBeneficiaireModal} onOpenChange={setShowBeneficiaireModal}>
        <DialogContent className="max-w-sm mx-4">
          <DialogHeader><DialogTitle>Prochain bénéficiaire</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Membre</Label>
              <Select value={beneficiaireId} onValueChange={setBeneficiaireId}>
                <SelectTrigger><SelectValue placeholder="Sélectionner" /></SelectTrigger>
                <SelectContent>
                  {tontineMembers.filter(tm => !tm.hasReceived).map(tm => {
                    const m = allMembers.find(mem => mem.id === tm.memberId);
                    return m ? <SelectItem key={m.id} value={m.id}>{m.firstName} {m.lastName}</SelectItem> : null;
                  })}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Date prévue</Label>
              <Input type="date" value={beneficiaireDate} onChange={e => setBeneficiaireDate(e.target.value)} />
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setShowBeneficiaireModal(false)}>Annuler</Button>
            <Button onClick={handleSaveBeneficiaire}>Enregistrer</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirm */}
      <Dialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
        <DialogContent className="max-w-sm mx-4">
          <DialogHeader>
            <DialogTitle className="text-destructive">Supprimer la tontine</DialogTitle>
            <DialogDescription>Cette action supprimera la tontine, ses membres et tous les paiements associés. Cette action est irréversible.</DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setShowDeleteConfirm(false)}>Annuler</Button>
            <Button variant="destructive" onClick={handleDelete}>Supprimer</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default TontinesPage;
