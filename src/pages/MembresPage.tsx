import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription
} from '@/components/ui/dialog';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { MemberAvatar } from '@/components/MemberAvatar';
import { SectionHeader } from '@/components/SectionHeader';
import { useAuth } from '@/contexts/AuthContext';
import { useMembers, useAddMember, useUpdateMember, useDeleteMember, useRegeneratePin, useUpdateMemberStatus } from '@/hooks/useMembers';
import { useAppSetting } from '@/hooks/useAppSettings';
import { useMemberBankTransactions } from '@/hooks/useTransactions';
import { useMemberLoans } from '@/hooks/useLoans';
import { Member, MemberRole, MemberStatus, generatePin, getStatusLabel, getStatusColor } from '@/types';
import { getRoleLabel, formatDate, formatCurrency, formatDateShort } from '@/data/mockData';
import {
  Search, Users, Phone, Mail, Calendar, Wallet, CreditCard,
  ArrowDownLeft, ArrowUpRight, Heart, AlertTriangle, Lock, MapPin,
  Plus, Edit, Trash2, RefreshCw, Copy, Check, Key, UserPlus
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

const ROLE_ORDER: MemberRole[] = [
  'president', 'vice-president', 'tresorier', 'secretaire', 'secretaire-adjoint',
  'commissaire', 'commissaire-adjoint', 'senseur', 'vice-senseur',
];

const MembresPage = () => {
  const { isAdmin, currentMember } = useAuth();
  const { data: members = [] } = useMembers();
  const { data: caisseSecoursMin } = useAppSetting('montant_caisse_secours_min');
  const addMemberMutation = useAddMember();
  const updateMemberMutation = useUpdateMember();
  const deleteMemberMutation = useDeleteMember();
  const regeneratePinMutation = useRegeneratePin();
  const updateStatusMutation = useUpdateMemberStatus();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);
  const [statusFilter, setStatusFilter] = useState<MemberStatus | 'all'>('all');

  // Modals
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [showPinModal, setShowPinModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);

  const [generatedPin, setGeneratedPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [copied, setCopied] = useState(false);
  const [newStatus, setNewStatus] = useState<MemberStatus>('actif');

  // Add form
  const [formData, setFormData] = useState({
    firstName: '', lastName: '', phone: '', email: '',
    dateNaissance: '', dateAdhesion: new Date().toISOString().split('T')[0],
    role: 'membre' as MemberRole, location: '',
  });

  // Edit form
  const [editFormData, setEditFormData] = useState({
    firstName: '', lastName: '', phone: '', email: '',
    dateNaissance: '', dateAdhesion: '', role: 'membre' as MemberRole, location: '',
  });

  const minSecours = Number(caisseSecoursMin) || 0;

  const getMemberDisplayStatus = (member: Member): string => {
    if (member.status === 'demissionnaire') return 'Démissionnaire';
    if (member.status === 'decede') return 'Décédé';
    if (member.status === 'inactif') return 'Inactif';
    return member.soldeSecours >= minSecours ? 'À jour' : 'Pas à jour';
  };

  const getMemberDisplayStatusColor = (member: Member): string => {
    if (member.status === 'demissionnaire') return 'bg-secondary/20 text-secondary-foreground';
    if (member.status === 'decede') return 'bg-destructive/10 text-destructive';
    if (member.status === 'inactif') return 'bg-muted text-muted-foreground';
    return member.soldeSecours >= minSecours
      ? 'bg-primary/10 text-primary'
      : 'bg-destructive/10 text-destructive';
  };

  const filteredMembers = members.filter(member => {
    const fullName = `${member.firstName} ${member.lastName}`.toLowerCase();
    const matchesSearch = fullName.includes(searchQuery.toLowerCase());
    const memberStatus = member.status || 'actif';
    const matchesStatus = statusFilter === 'all' || memberStatus === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const bureauMembers = filteredMembers
    .filter(m => ROLE_ORDER.includes(m.role))
    .sort((a, b) => ROLE_ORDER.indexOf(a.role) - ROLE_ORDER.indexOf(b.role));
  const regularMembers = filteredMembers.filter(m => m.role === 'membre');

  const canViewFullDetails = isAdmin || selectedMember?.id === currentMember?.id;

  const statusCounts = {
    all: members.length,
    actif: members.filter(m => (m.status || 'actif') === 'actif').length,
    inactif: members.filter(m => m.status === 'inactif').length,
    demissionnaire: members.filter(m => m.status === 'demissionnaire').length,
    decede: members.filter(m => m.status === 'decede').length,
  };

  const handleAddMember = async () => {
    const pin = generatePin();
    await addMemberMutation.mutateAsync({
      firstName: formData.firstName, lastName: formData.lastName,
      phone: formData.phone, email: formData.email || undefined,
      dateNaissance: formData.dateNaissance || undefined,
      dateAdhesion: formData.dateAdhesion, role: formData.role,
      positionTontineHebdo: members.length + 1, isActive: true, pin,
      soldeScolaire: 0, soldeAnnuelle: 0, soldeSecours: 0, totalSanctions: 0,
      location: formData.location || undefined, status: 'actif' as MemberStatus,
    } as any);
    setGeneratedPin(pin);
    setFormData({ firstName: '', lastName: '', phone: '', email: '', dateNaissance: '', dateAdhesion: new Date().toISOString().split('T')[0], role: 'membre', location: '' });
  };

  const handleEditMember = (member: Member) => {
    setSelectedMember(member);
    setEditFormData({
      firstName: member.firstName, lastName: member.lastName,
      phone: member.phone, email: member.email || '',
      dateNaissance: member.dateNaissance || '', dateAdhesion: member.dateAdhesion,
      role: member.role, location: member.location || '',
    });
    setShowEditModal(true);
  };

  const handleSaveEdit = async () => {
    if (!selectedMember) return;
    await updateMemberMutation.mutateAsync({
      id: selectedMember.id,
      updates: {
        firstName: editFormData.firstName, lastName: editFormData.lastName,
        phone: editFormData.phone, email: editFormData.email || undefined,
        dateNaissance: editFormData.dateNaissance || undefined,
        dateAdhesion: editFormData.dateAdhesion, role: editFormData.role,
        location: editFormData.location || undefined,
      },
    });
    setShowEditModal(false);
  };

  const handleDeleteMember = async () => {
    if (!selectedMember) return;
    await deleteMemberMutation.mutateAsync(selectedMember.id);
    setShowDeleteModal(false);
    setSelectedMember(null);
  };

  const handleRegeneratePin = async (member: Member) => {
    setSelectedMember(member);
    const result = await regeneratePinMutation.mutateAsync(member.id);
    setNewPin(result.newPin);
    setShowPinModal(true);
  };

  const handleChangeStatus = (member: Member) => {
    setSelectedMember(member);
    setNewStatus(member.status || 'actif');
    setShowStatusModal(true);
  };

  const handleSaveStatus = async () => {
    if (!selectedMember) return;
    await updateStatusMutation.mutateAsync({ id: selectedMember.id, status: newStatus });
    setShowStatusModal(false);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const renderMemberRow = (member: Member) => (
    <Card key={member.id} className="cursor-pointer hover:shadow-md transition-shadow"
      onClick={() => { setSelectedMember(member); setShowDetailModal(true); }}>
      <CardContent className="p-3">
        <div className="flex items-center gap-3">
          <MemberAvatar member={member} size="lg" />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-semibold text-foreground truncate text-sm">
                {member.firstName} {member.lastName}
              </h3>
              <Badge className={cn('text-[10px] px-1.5 py-0', member.role !== 'membre' ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground')}>
                {getRoleLabel(member.role)}
              </Badge>
            </div>
            <div className="flex items-center gap-2 mt-1">
              <Badge className={cn('text-[10px] px-1.5 py-0 border-0', getMemberDisplayStatusColor(member))}>
                {getMemberDisplayStatus(member)}
              </Badge>
            </div>
          </div>
          {isAdmin && (
            <div className="flex gap-1 flex-shrink-0" onClick={e => e.stopPropagation()}>
              <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={() => handleEditMember(member)}>
                <Edit className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={() => handleChangeStatus(member)}>
                <Users className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={() => handleRegeneratePin(member)}>
                <RefreshCw className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-destructive"
                onClick={() => { setSelectedMember(member); setShowDeleteModal(true); }}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="min-h-screen pb-20">
      <div className="bg-primary px-4 pt-6 pb-4">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-xl font-bold text-primary-foreground">Membres</h1>
          {isAdmin && (
            <Button size="sm" variant="secondary" onClick={() => { setGeneratedPin(''); setShowAddModal(true); }}>
              <Plus className="h-4 w-4 mr-1" /> Ajouter
            </Button>
          )}
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Rechercher un membre..." value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)} className="pl-10 bg-background" />
        </div>
      </div>

      <div className="px-4 py-4 space-y-6">
        {/* Status filters */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {(['all', 'actif', 'inactif', 'demissionnaire', 'decede'] as const).map(status => (
            <Button key={status} variant={statusFilter === status ? 'default' : 'outline'} size="sm" className="flex-shrink-0 text-xs"
              onClick={() => setStatusFilter(status)}>
              {status === 'all' ? 'Tous' : getStatusLabel(status as MemberStatus)}
              <Badge variant="secondary" className="ml-1.5 text-[10px] px-1.5 py-0">{statusCounts[status]}</Badge>
            </Button>
          ))}
        </div>

        {/* Bureau */}
        {bureauMembers.length > 0 && (
          <section>
            <SectionHeader title="Bureau Exécutif" icon={Users} />
            <div className="space-y-2">{bureauMembers.map(renderMemberRow)}</div>
          </section>
        )}

        {/* Membres */}
        {regularMembers.length > 0 && (
          <section>
            <SectionHeader title="Membres" action={<Badge variant="secondary">{regularMembers.length}</Badge>} />
            <div className="space-y-2">{regularMembers.map(renderMemberRow)}</div>
          </section>
        )}

        {filteredMembers.length === 0 && (
          <div className="text-center py-12">
            <Users className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground">Aucun membre trouvé</p>
          </div>
        )}
      </div>

      {/* Detail Modal */}
      <Dialog open={showDetailModal} onOpenChange={setShowDetailModal}>
        <DialogContent className="max-w-md mx-4 max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3">
              {selectedMember && (
                <>
                  <MemberAvatar member={selectedMember} size="lg" />
                  <div>
                    <span className="block">{selectedMember.firstName} {selectedMember.lastName}</span>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge className="text-xs">{getRoleLabel(selectedMember.role)}</Badge>
                      <Badge className={cn("text-xs border-0", getMemberDisplayStatusColor(selectedMember))}>
                        {getMemberDisplayStatus(selectedMember)}
                      </Badge>
                    </div>
                  </div>
                </>
              )}
            </DialogTitle>
          </DialogHeader>
          {selectedMember && (
            <div className="space-y-4">
              <div className="space-y-3">
                <div className="flex items-center gap-3 text-sm"><Phone className="h-4 w-4 text-muted-foreground" /><span>{selectedMember.phone}</span></div>
                {selectedMember.email && <div className="flex items-center gap-3 text-sm"><Mail className="h-4 w-4 text-muted-foreground" /><span>{selectedMember.email}</span></div>}
                {selectedMember.location && <div className="flex items-center gap-3 text-sm"><MapPin className="h-4 w-4 text-muted-foreground" /><span>{selectedMember.location}</span></div>}
                <div className="flex items-center gap-3 text-sm"><Calendar className="h-4 w-4 text-muted-foreground" /><span>Membre depuis {formatDate(selectedMember.dateAdhesion)}</span></div>
              </div>

              {canViewFullDetails ? (
                <>
                  <div className="border-t pt-4">
                    <h4 className="font-medium mb-3">Soldes personnels</h4>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-muted rounded-lg p-3">
                        <p className="text-xs text-muted-foreground">Banque Scolaire</p>
                        <p className="font-semibold text-primary">{formatCurrency(selectedMember.soldeScolaire)}</p>
                      </div>
                      <div className="bg-muted rounded-lg p-3">
                        <p className="text-xs text-muted-foreground">Banque Annuelle</p>
                        <p className="font-semibold text-primary">{formatCurrency(selectedMember.soldeAnnuelle)}</p>
                      </div>
                      <div className="bg-primary/10 rounded-lg p-3">
                        <p className="text-xs text-muted-foreground flex items-center gap-1"><Heart className="h-3 w-3" /> Caisse Secours</p>
                        <p className="font-semibold text-primary">{formatCurrency(selectedMember.soldeSecours)}</p>
                      </div>
                      <div className="bg-accent/10 rounded-lg p-3">
                        <p className="text-xs text-muted-foreground flex items-center gap-1"><AlertTriangle className="h-3 w-3" /> Sanctions</p>
                        <p className="font-semibold text-accent">{formatCurrency(selectedMember.totalSanctions)}</p>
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
            <Button variant="outline" onClick={() => setShowDetailModal(false)}>Fermer</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Member Modal */}
      <Dialog open={showAddModal} onOpenChange={setShowAddModal}>
        <DialogContent className="max-w-md mx-4 max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><UserPlus className="h-5 w-5 text-primary" />Nouveau membre</DialogTitle>
          </DialogHeader>
          {!generatedPin ? (
            <>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2"><Label>Prénom</Label><Input placeholder="Prénom" value={formData.firstName} onChange={e => setFormData({ ...formData, firstName: e.target.value })} /></div>
                  <div className="space-y-2"><Label>Nom</Label><Input placeholder="Nom" value={formData.lastName} onChange={e => setFormData({ ...formData, lastName: e.target.value })} /></div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2"><Label>Date de naissance</Label><Input type="date" value={formData.dateNaissance} onChange={e => setFormData({ ...formData, dateNaissance: e.target.value })} /></div>
                  <div className="space-y-2"><Label>Date d'inscription</Label><Input type="date" value={formData.dateAdhesion} onChange={e => setFormData({ ...formData, dateAdhesion: e.target.value })} /></div>
                </div>
                <div className="space-y-2"><Label>Téléphone</Label><Input type="tel" placeholder="+237 6XX XXX XXX" value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })} /></div>
                <div className="space-y-2"><Label>Email (optionnel)</Label><Input type="email" placeholder="email@example.com" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} /></div>
                <div className="space-y-2"><Label>Localisation (optionnel)</Label><Input placeholder="Quartier, Ville" value={formData.location} onChange={e => setFormData({ ...formData, location: e.target.value })} /></div>
                <div className="space-y-2">
                  <Label>Rôle</Label>
                  <Select value={formData.role} onValueChange={v => setFormData({ ...formData, role: v as MemberRole })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {['president', 'vice-president', 'secretaire', 'secretaire-adjoint', 'tresorier', 'commissaire', 'commissaire-adjoint', 'senseur', 'vice-senseur', 'membre'].map(r => (
                        <SelectItem key={r} value={r}>{getRoleLabel(r as MemberRole)}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <DialogFooter className="gap-2">
                <Button variant="outline" onClick={() => setShowAddModal(false)}>Annuler</Button>
                <Button onClick={handleAddMember} disabled={!formData.firstName || !formData.lastName || !formData.phone}>Ajouter</Button>
              </DialogFooter>
            </>
          ) : (
            <div className="text-center py-4">
              <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4"><Check className="h-8 w-8 text-primary" /></div>
              <p className="font-medium mb-2">Membre ajouté avec succès!</p>
              <p className="text-sm text-muted-foreground mb-4">Code PIN :</p>
              <div className="flex items-center justify-center gap-2 mb-6">
                <div className="bg-muted px-6 py-3 rounded-lg"><span className="text-2xl font-mono font-bold tracking-widest">{generatedPin}</span></div>
                <Button variant="outline" size="icon" onClick={() => copyToClipboard(generatedPin)}>{copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}</Button>
              </div>
              <Button className="w-full" onClick={() => { setShowAddModal(false); setGeneratedPin(''); }}>Fermer</Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Edit Member Modal */}
      <Dialog open={showEditModal} onOpenChange={setShowEditModal}>
        <DialogContent className="max-w-md mx-4 max-h-[80vh] overflow-y-auto">
          <DialogHeader><DialogTitle>Modifier le membre</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2"><Label>Prénom</Label><Input value={editFormData.firstName} onChange={e => setEditFormData({ ...editFormData, firstName: e.target.value })} /></div>
              <div className="space-y-2"><Label>Nom</Label><Input value={editFormData.lastName} onChange={e => setEditFormData({ ...editFormData, lastName: e.target.value })} /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2"><Label>Date de naissance</Label><Input type="date" value={editFormData.dateNaissance} onChange={e => setEditFormData({ ...editFormData, dateNaissance: e.target.value })} /></div>
              <div className="space-y-2"><Label>Date d'inscription</Label><Input type="date" value={editFormData.dateAdhesion} onChange={e => setEditFormData({ ...editFormData, dateAdhesion: e.target.value })} /></div>
            </div>
            <div className="space-y-2"><Label>Téléphone</Label><Input type="tel" value={editFormData.phone} onChange={e => setEditFormData({ ...editFormData, phone: e.target.value })} /></div>
            <div className="space-y-2"><Label>Email</Label><Input type="email" value={editFormData.email} onChange={e => setEditFormData({ ...editFormData, email: e.target.value })} /></div>
            <div className="space-y-2"><Label>Localisation</Label><Input value={editFormData.location} onChange={e => setEditFormData({ ...editFormData, location: e.target.value })} /></div>
            <div className="space-y-2">
              <Label>Rôle</Label>
              <Select value={editFormData.role} onValueChange={v => setEditFormData({ ...editFormData, role: v as MemberRole })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {['president', 'vice-president', 'secretaire', 'secretaire-adjoint', 'tresorier', 'commissaire', 'commissaire-adjoint', 'senseur', 'vice-senseur', 'membre'].map(r => (
                    <SelectItem key={r} value={r}>{getRoleLabel(r as MemberRole)}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setShowEditModal(false)}>Annuler</Button>
            <Button onClick={handleSaveEdit}>Enregistrer</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Status Modal */}
      <Dialog open={showStatusModal} onOpenChange={setShowStatusModal}>
        <DialogContent className="max-w-sm mx-4">
          <DialogHeader>
            <DialogTitle>Modifier le statut</DialogTitle>
            <DialogDescription>{selectedMember?.firstName} {selectedMember?.lastName}</DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label>Statut</Label>
            <Select value={newStatus} onValueChange={v => setNewStatus(v as MemberStatus)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="actif">Actif</SelectItem>
                <SelectItem value="inactif">Inactif</SelectItem>
                <SelectItem value="demissionnaire">Démissionnaire</SelectItem>
                <SelectItem value="decede">Décédé</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setShowStatusModal(false)}>Annuler</Button>
            <Button onClick={handleSaveStatus}>Enregistrer</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* PIN Modal */}
      <Dialog open={showPinModal} onOpenChange={setShowPinModal}>
        <DialogContent className="max-w-sm mx-4">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><Key className="h-5 w-5 text-primary" />Nouveau PIN</DialogTitle>
            <DialogDescription>PIN régénéré pour {selectedMember?.firstName} {selectedMember?.lastName}</DialogDescription>
          </DialogHeader>
          <div className="text-center py-4">
            <div className="flex items-center justify-center gap-2 mb-4">
              <div className="bg-muted px-6 py-3 rounded-lg"><span className="text-2xl font-mono font-bold tracking-widest">{newPin}</span></div>
              <Button variant="outline" size="icon" onClick={() => copyToClipboard(newPin)}>{copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}</Button>
            </div>
          </div>
          <DialogFooter><Button onClick={() => setShowPinModal(false)} className="w-full">Fermer</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Modal */}
      <Dialog open={showDeleteModal} onOpenChange={setShowDeleteModal}>
        <DialogContent className="max-w-sm mx-4">
          <DialogHeader>
            <DialogTitle className="text-destructive">Supprimer le membre</DialogTitle>
            <DialogDescription>Supprimer {selectedMember?.firstName} {selectedMember?.lastName} ? Irréversible.</DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setShowDeleteModal(false)}>Annuler</Button>
            <Button variant="destructive" onClick={handleDeleteMember}>Supprimer</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

// Transaction history component
const MemberTransactionHistory = ({ memberId }: { memberId: string }) => {
  const { data: transactions = [] } = useMemberBankTransactions(memberId);
  const { data: loans = [] } = useMemberLoans(memberId);

  const twelveMonthsAgo = new Date();
  twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 12);
  const cutoff = twelveMonthsAgo.toISOString().split('T')[0];
  const recentTransactions = transactions.filter(tx => tx.date >= cutoff).slice(0, 10);
  const activeLoans = loans.filter(l => !l.isRembourse);

  return (
    <div className="space-y-4">
      {activeLoans.length > 0 && (
        <div>
          <h4 className="font-medium mb-2 flex items-center gap-2"><CreditCard className="h-4 w-4 text-primary" />Emprunts en cours</h4>
          <div className="space-y-2">
            {activeLoans.map(loan => (
              <Card key={loan.id} className="bg-accent/10">
                <CardContent className="p-3">
                  <div className="flex justify-between">
                    <div>
                      <p className="text-sm font-medium">Emprunt {loan.bankType === 'scolaire' ? 'Scolaire' : 'Annuel'}</p>
                      <p className="text-xs text-muted-foreground">Remboursement le {formatDateShort(loan.dateRemboursement)}</p>
                    </div>
                    <p className="text-sm font-bold text-accent">{formatCurrency(loan.montantARembourser)}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
      <div>
        <h4 className="font-medium mb-2 flex items-center gap-2"><Wallet className="h-4 w-4 text-primary" />Transactions (12 mois)</h4>
        {recentTransactions.length > 0 ? (
          <div className="space-y-1">
            {recentTransactions.map(tx => (
              <div key={tx.id} className="flex items-center justify-between py-2 border-b last:border-0">
                <div className="flex items-center gap-2">
                  <div className={cn('p-1 rounded-full', tx.type === 'depot' ? 'bg-primary/10' : 'bg-accent/10')}>
                    {tx.type === 'depot' ? <ArrowDownLeft className="h-3 w-3 text-primary" /> : <ArrowUpRight className="h-3 w-3 text-accent" />}
                  </div>
                  <div>
                    <p className="text-xs font-medium capitalize">Banque {tx.bankType}</p>
                    <p className="text-[10px] text-muted-foreground">{formatDateShort(tx.date)}</p>
                  </div>
                </div>
                <p className={cn('text-xs font-semibold', tx.type === 'depot' ? 'text-primary' : 'text-accent')}>
                  {tx.type === 'depot' ? '+' : '-'}{formatCurrency(tx.montant)}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-center text-muted-foreground text-sm py-4">Aucune transaction</p>
        )}
      </div>
    </div>
  );
};

export default MembresPage;
