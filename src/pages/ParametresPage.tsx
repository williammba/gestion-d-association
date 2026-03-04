import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle,
  DialogFooter,
  DialogDescription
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
import { Badge } from '@/components/ui/badge';
import { SectionHeader } from '@/components/SectionHeader';
import { MemberAvatar } from '@/components/MemberAvatar';
import { useAuth } from '@/contexts/AuthContext';
import { useMembers, useAddMember, useUpdateMember, useDeleteMember, useRegeneratePin, useUpdateMemberStatus } from '@/hooks/useMembers';
import { useAppSetting, useUpdateAppSetting } from '@/hooks/useAppSettings';
import { Member, MemberRole, MemberStatus, generatePin, getStatusLabel, getStatusColor } from '@/types';
import { getRoleLabel } from '@/data/mockData';
import { 
  Settings, 
  Users, 
  Plus, 
  RefreshCw, 
  Copy, 
  Check,
  UserPlus,
  Key,
  Search,
  Edit,
  Trash2,
  Lock,
  Save,
  Palette,
  Image
} from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { supabase } from '@/integrations/supabase/client';

const ParametresPage = () => {
  const { isAdmin, currentAssociation } = useAuth();
  const { data: members = [] } = useMembers();
  const addMemberMutation = useAddMember();
  const updateMemberMutation = useUpdateMember();
  const deleteMemberMutation = useDeleteMember();
  const regeneratePinMutation = useRegeneratePin();
  const updateStatusMutation = useUpdateMemberStatus();
  
  // Admin PIN
  const { data: currentAdminPin } = useAppSetting('admin_pin');
  const updateSettingMutation = useUpdateAppSetting();
  const [showPinChangeModal, setShowPinChangeModal] = useState(false);
  const [oldPin, setOldPin] = useState('');
  const [newAdminPin, setNewAdminPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [pinError, setPinError] = useState('');
  
  const [showAddModal, setShowAddModal] = useState(false);
  const [showPinModal, setShowPinModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [showCustomizeModal, setShowCustomizeModal] = useState(false);
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);
  const [newPin, setNewPin] = useState('');
  const [copied, setCopied] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [newStatus, setNewStatus] = useState<MemberStatus>('actif');

  // Customization
  const [customColor, setCustomColor] = useState(currentAssociation?.primaryColor || '#007A33');

  // Form state for new member
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    email: '',
    dateNaissance: '',
    dateAdhesion: new Date().toISOString().split('T')[0],
    role: 'membre' as MemberRole,
    location: '',
  });
  const [generatedPin, setGeneratedPin] = useState('');

  // Form state for edit member
  const [editFormData, setEditFormData] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    email: '',
    dateNaissance: '',
    dateAdhesion: '',
    role: 'membre' as MemberRole,
    location: '',
  });

  const filteredMembers = members.filter(m => 
    `${m.firstName} ${m.lastName}`.toLowerCase().includes(searchQuery.toLowerCase()) ||
    m.phone.includes(searchQuery)
  );

  const handleAddMember = async () => {
    const pin = generatePin();
    const newMember = {
      firstName: formData.firstName,
      lastName: formData.lastName,
      phone: formData.phone,
      email: formData.email || undefined,
      dateNaissance: formData.dateNaissance || undefined,
      dateAdhesion: formData.dateAdhesion,
      role: formData.role,
      positionTontineHebdo: members.length + 1,
      isActive: true,
      pin,
      soldeScolaire: 0,
      soldeAnnuelle: 0,
      soldeSecours: 0,
      totalSanctions: 0,
      location: formData.location || undefined,
      status: 'actif' as MemberStatus,
    };
    
    await addMemberMutation.mutateAsync(newMember as any);
    setGeneratedPin(pin);
    setFormData({
      firstName: '', lastName: '', phone: '', email: '',
      dateNaissance: '', dateAdhesion: new Date().toISOString().split('T')[0],
      role: 'membre', location: '',
    });
  };

  const handleEditMember = (member: Member) => {
    setSelectedMember(member);
    setEditFormData({
      firstName: member.firstName,
      lastName: member.lastName,
      phone: member.phone,
      email: member.email || '',
      dateNaissance: member.dateNaissance || '',
      dateAdhesion: member.dateAdhesion,
      role: member.role,
      location: member.location || '',
    });
    setShowEditModal(true);
  };

  const handleSaveEdit = async () => {
    if (!selectedMember) return;
    await updateMemberMutation.mutateAsync({
      id: selectedMember.id,
      updates: {
        firstName: editFormData.firstName,
        lastName: editFormData.lastName,
        phone: editFormData.phone,
        email: editFormData.email || undefined,
        dateNaissance: editFormData.dateNaissance || undefined,
        dateAdhesion: editFormData.dateAdhesion,
        role: editFormData.role,
        location: editFormData.location || undefined,
      }
    });
    setShowEditModal(false);
    setSelectedMember(null);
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
    setNewStatus(member.status);
    setShowStatusModal(true);
  };

  const handleSaveStatus = async () => {
    if (!selectedMember) return;
    await updateStatusMutation.mutateAsync({ id: selectedMember.id, status: newStatus });
    setShowStatusModal(false);
    setSelectedMember(null);
  };

  const handleChangeAdminPin = async () => {
    setPinError('');
    if (oldPin !== (currentAdminPin || '1234')) {
      setPinError('L\'ancien PIN est incorrect');
      return;
    }
    if (newAdminPin.length !== 4 || !/^\d{4}$/.test(newAdminPin)) {
      setPinError('Le nouveau PIN doit contenir exactement 4 chiffres');
      return;
    }
    if (newAdminPin !== confirmPin) {
      setPinError('Les PINs ne correspondent pas');
      return;
    }
    await updateSettingMutation.mutateAsync({ key: 'admin_pin', value: newAdminPin });
    toast.success('PIN administrateur modifié avec succès');
    setShowPinChangeModal(false);
    setOldPin(''); setNewAdminPin(''); setConfirmPin('');
  };

  const handleSaveCustomization = async () => {
    if (!currentAssociation) return;
    const { error } = await supabase
      .from('associations')
      .update({ primary_color: customColor } as any)
      .eq('id', currentAssociation.id);
    
    if (error) {
      toast.error('Erreur: ' + error.message);
    } else {
      toast.success('Personnalisation enregistrée');
      setShowCustomizeModal(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!isAdmin) {
    return (
      <div className="min-h-screen pb-20">
        <div className="bg-primary px-4 pt-6 pb-4">
          <h1 className="text-xl font-bold text-primary-foreground">Paramètres</h1>
        </div>
        <div className="flex items-center justify-center h-[50vh]">
          <Card className="max-w-sm mx-4">
            <CardContent className="pt-6 text-center">
              <Settings className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">
                Accès réservé au Président et au Secrétaire
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-20">
      <div className="bg-primary px-4 pt-6 pb-4">
        <h1 className="text-xl font-bold text-primary-foreground mb-2">Paramètres</h1>
        <p className="text-sm text-primary-foreground/80">
          Administration de l'association
        </p>
      </div>

      <div className="px-4 py-4 space-y-6">
        {/* Section Personnalisation */}
        <section>
          <SectionHeader title="Personnalisation" icon={Palette} />
          <Card>
            <CardContent className="p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-sm">Apparence de l'association</p>
                  <p className="text-xs text-muted-foreground">Logo et couleur primaire</p>
                </div>
                <Button size="sm" variant="outline" onClick={() => setShowCustomizeModal(true)}>
                  <Palette className="h-4 w-4 mr-1" />
                  Personnaliser
                </Button>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Section PIN Admin */}
        <section>
          <SectionHeader title="Sécurité" icon={Lock} />
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-sm">Code PIN Administrateur</p>
                  <p className="text-xs text-muted-foreground">PIN de connexion admin</p>
                </div>
                <Button size="sm" variant="outline" onClick={() => setShowPinChangeModal(true)}>
                  <Key className="h-4 w-4 mr-1" />
                  Modifier
                </Button>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Section Gestion des membres */}
        <section>
          <SectionHeader 
            title="Gestion des membres" 
            icon={Users}
            action={
              <Button size="sm" onClick={() => setShowAddModal(true)}>
                <Plus className="h-4 w-4 mr-1" />
                Ajouter
              </Button>
            }
          />

          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Rechercher un membre..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>

          <Card>
            <CardContent className="p-3">
              <div className="space-y-2">
                {filteredMembers.map(member => (
                  <div 
                    key={member.id}
                    className="flex items-center justify-between p-3 bg-muted/30 rounded-lg"
                  >
                    <div className="flex items-center gap-3">
                      <MemberAvatar member={member} size="sm" />
                      <div>
                        <p className="font-medium text-sm">
                          {member.firstName} {member.lastName}
                        </p>
                        <div className="flex items-center gap-2">
                          <p className="text-xs text-muted-foreground">
                            {getRoleLabel(member.role)}
                          </p>
                          <Badge className={cn("text-[10px] px-1 py-0 border-0", getStatusColor(member.status))}>
                            {getStatusLabel(member.status)}
                          </Badge>
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="sm" className="h-8 w-8 p-0"
                        onClick={() => handleEditMember(member)}>
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm" className="h-8 w-8 p-0"
                        onClick={() => handleChangeStatus(member)}>
                        <Users className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm" className="h-8 w-8 p-0"
                        onClick={() => handleRegeneratePin(member)}>
                        <RefreshCw className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-destructive"
                        onClick={() => { setSelectedMember(member); setShowDeleteModal(true); }}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </section>
      </div>

      {/* Modal Personnalisation */}
      <Dialog open={showCustomizeModal} onOpenChange={setShowCustomizeModal}>
        <DialogContent className="max-w-sm mx-4">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Palette className="h-5 w-5 text-primary" />
              Personnalisation
            </DialogTitle>
            <DialogDescription>
              Personnalisez l'apparence de votre association
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Couleur primaire</Label>
              <div className="flex items-center gap-3">
                <input 
                  type="color" 
                  value={customColor}
                  onChange={(e) => setCustomColor(e.target.value)}
                  className="h-10 w-16 rounded border cursor-pointer"
                />
                <Input 
                  value={customColor}
                  onChange={(e) => setCustomColor(e.target.value)}
                  placeholder="#007A33"
                  className="flex-1"
                />
              </div>
              <div className="flex gap-2 mt-2">
                {['#007A33', '#1e40af', '#7c3aed', '#dc2626', '#ea580c', '#0d9488'].map(color => (
                  <button
                    key={color}
                    className="h-8 w-8 rounded-full border-2 transition-transform hover:scale-110"
                    style={{ backgroundColor: color, borderColor: customColor === color ? 'black' : 'transparent' }}
                    onClick={() => setCustomColor(color)}
                  />
                ))}
              </div>
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setShowCustomizeModal(false)}>Annuler</Button>
            <Button onClick={handleSaveCustomization}>
              <Save className="h-4 w-4 mr-1" />
              Enregistrer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Modal Modifier statut */}
      <Dialog open={showStatusModal} onOpenChange={setShowStatusModal}>
        <DialogContent className="max-w-sm mx-4">
          <DialogHeader>
            <DialogTitle>Modifier le statut</DialogTitle>
            <DialogDescription>
              {selectedMember?.firstName} {selectedMember?.lastName}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-2">
            <Label>Statut</Label>
            <Select value={newStatus} onValueChange={(v) => setNewStatus(v as MemberStatus)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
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

      {/* Modal Modifier PIN Admin */}
      <Dialog open={showPinChangeModal} onOpenChange={setShowPinChangeModal}>
        <DialogContent className="max-w-sm mx-4">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Key className="h-5 w-5 text-primary" />
              Modifier le PIN Admin
            </DialogTitle>
            <DialogDescription>
              Changez le code PIN de connexion administrateur
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Ancien PIN</Label>
              <Input type="password" maxLength={4} placeholder="••••" value={oldPin}
                onChange={(e) => { setOldPin(e.target.value); setPinError(''); }} />
            </div>
            <div className="space-y-2">
              <Label>Nouveau PIN</Label>
              <Input type="password" maxLength={4} placeholder="••••" value={newAdminPin}
                onChange={(e) => { setNewAdminPin(e.target.value); setPinError(''); }} />
            </div>
            <div className="space-y-2">
              <Label>Confirmer le nouveau PIN</Label>
              <Input type="password" maxLength={4} placeholder="••••" value={confirmPin}
                onChange={(e) => { setConfirmPin(e.target.value); setPinError(''); }} />
            </div>
            {pinError && <p className="text-xs text-destructive">{pinError}</p>}
          </div>

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setShowPinChangeModal(false)}>Annuler</Button>
            <Button onClick={handleChangeAdminPin} disabled={!oldPin || !newAdminPin || !confirmPin}>
              <Save className="h-4 w-4 mr-1" />
              Enregistrer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Modal Ajouter membre */}
      <Dialog open={showAddModal} onOpenChange={setShowAddModal}>
        <DialogContent className="max-w-md mx-4 max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <UserPlus className="h-5 w-5 text-primary" />
              Nouveau membre
            </DialogTitle>
          </DialogHeader>
          
          {!generatedPin ? (
            <>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Label>Prénom</Label>
                    <Input placeholder="Prénom" value={formData.firstName}
                      onChange={(e) => setFormData({...formData, firstName: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <Label>Nom</Label>
                    <Input placeholder="Nom" value={formData.lastName}
                      onChange={(e) => setFormData({...formData, lastName: e.target.value})} />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Label>Date de naissance</Label>
                    <Input type="date" value={formData.dateNaissance}
                      onChange={(e) => setFormData({...formData, dateNaissance: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <Label>Date d'inscription</Label>
                    <Input type="date" value={formData.dateAdhesion}
                      onChange={(e) => setFormData({...formData, dateAdhesion: e.target.value})} />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Téléphone</Label>
                  <Input type="tel" placeholder="+237 6XX XXX XXX" value={formData.phone}
                    onChange={(e) => setFormData({...formData, phone: e.target.value})} />
                </div>

                <div className="space-y-2">
                  <Label>Email (optionnel)</Label>
                  <Input type="email" placeholder="email@example.com" value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})} />
                </div>

                <div className="space-y-2">
                  <Label>Localisation (optionnel)</Label>
                  <Input placeholder="Quartier, Ville" value={formData.location}
                    onChange={(e) => setFormData({...formData, location: e.target.value})} />
                </div>

                <div className="space-y-2">
                  <Label>Rôle</Label>
                  <Select value={formData.role} onValueChange={(v) => setFormData({...formData, role: v as MemberRole})}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="president">Président</SelectItem>
                      <SelectItem value="vice-president">Vice-Président</SelectItem>
                      <SelectItem value="secretaire">Secrétaire</SelectItem>
                      <SelectItem value="secretaire-adjoint">Secrétaire Adjoint</SelectItem>
                      <SelectItem value="tresorier">Trésorier</SelectItem>
                      <SelectItem value="commissaire">Commissaire</SelectItem>
                      <SelectItem value="commissaire-adjoint">Commissaire Adjoint</SelectItem>
                      <SelectItem value="senseur">Senseur</SelectItem>
                      <SelectItem value="vice-senseur">Vice-Senseur</SelectItem>
                      <SelectItem value="membre">Membre</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <DialogFooter className="gap-2">
                <Button variant="outline" onClick={() => setShowAddModal(false)}>Annuler</Button>
                <Button onClick={handleAddMember}
                  disabled={!formData.firstName || !formData.lastName || !formData.phone}>
                  Ajouter le membre
                </Button>
              </DialogFooter>
            </>
          ) : (
            <div className="text-center py-4">
              <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <Check className="h-8 w-8 text-primary" />
              </div>
              <p className="font-medium mb-2">Membre ajouté avec succès!</p>
              <p className="text-sm text-muted-foreground mb-4">
                Voici le code PIN généré automatiquement :
              </p>
              <div className="flex items-center justify-center gap-2 mb-6">
                <div className="bg-muted px-6 py-3 rounded-lg">
                  <span className="text-2xl font-mono font-bold tracking-widest">{generatedPin}</span>
                </div>
                <Button variant="outline" size="icon" onClick={() => copyToClipboard(generatedPin)}>
                  {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">Communiquez ce code au nouveau membre</p>
              <Button className="mt-4 w-full" onClick={() => { setShowAddModal(false); setGeneratedPin(''); }}>
                Fermer
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Modal Régénérer PIN */}
      <Dialog open={showPinModal} onOpenChange={setShowPinModal}>
        <DialogContent className="max-w-sm mx-4">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Key className="h-5 w-5 text-primary" />
              Nouveau code PIN
            </DialogTitle>
            <DialogDescription>
              PIN régénéré pour {selectedMember?.firstName} {selectedMember?.lastName}
            </DialogDescription>
          </DialogHeader>
          
          <div className="text-center py-4">
            <div className="flex items-center justify-center gap-2 mb-4">
              <div className="bg-muted px-6 py-3 rounded-lg">
                <span className="text-2xl font-mono font-bold tracking-widest">{newPin}</span>
              </div>
              <Button variant="outline" size="icon" onClick={() => copyToClipboard(newPin)}>
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">Communiquez ce nouveau code au membre</p>
          </div>

          <DialogFooter>
            <Button onClick={() => setShowPinModal(false)} className="w-full">Fermer</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Modal Modifier membre */}
      <Dialog open={showEditModal} onOpenChange={setShowEditModal}>
        <DialogContent className="max-w-md mx-4 max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Edit className="h-5 w-5 text-primary" />
              Modifier le membre
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Prénom</Label>
                <Input placeholder="Prénom" value={editFormData.firstName}
                  onChange={(e) => setEditFormData({...editFormData, firstName: e.target.value})} />
              </div>
              <div className="space-y-2">
                <Label>Nom</Label>
                <Input placeholder="Nom" value={editFormData.lastName}
                  onChange={(e) => setEditFormData({...editFormData, lastName: e.target.value})} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Date de naissance</Label>
                <Input type="date" value={editFormData.dateNaissance}
                  onChange={(e) => setEditFormData({...editFormData, dateNaissance: e.target.value})} />
              </div>
              <div className="space-y-2">
                <Label>Date d'inscription</Label>
                <Input type="date" value={editFormData.dateAdhesion}
                  onChange={(e) => setEditFormData({...editFormData, dateAdhesion: e.target.value})} />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Téléphone</Label>
              <Input type="tel" placeholder="+237 6XX XXX XXX" value={editFormData.phone}
                onChange={(e) => setEditFormData({...editFormData, phone: e.target.value})} />
            </div>

            <div className="space-y-2">
              <Label>Email (optionnel)</Label>
              <Input type="email" placeholder="email@example.com" value={editFormData.email}
                onChange={(e) => setEditFormData({...editFormData, email: e.target.value})} />
            </div>

            <div className="space-y-2">
              <Label>Localisation</Label>
              <Input placeholder="Quartier, Ville" value={editFormData.location}
                onChange={(e) => setEditFormData({...editFormData, location: e.target.value})} />
            </div>

            <div className="space-y-2">
              <Label>Rôle</Label>
              <Select value={editFormData.role} onValueChange={(v) => setEditFormData({...editFormData, role: v as MemberRole})}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="president">Président</SelectItem>
                  <SelectItem value="vice-president">Vice-Président</SelectItem>
                  <SelectItem value="secretaire">Secrétaire</SelectItem>
                  <SelectItem value="secretaire-adjoint">Secrétaire Adjoint</SelectItem>
                  <SelectItem value="tresorier">Trésorier</SelectItem>
                  <SelectItem value="commissaire">Commissaire</SelectItem>
                  <SelectItem value="commissaire-adjoint">Commissaire Adjoint</SelectItem>
                  <SelectItem value="senseur">Senseur</SelectItem>
                  <SelectItem value="vice-senseur">Vice-Senseur</SelectItem>
                  <SelectItem value="membre">Membre</SelectItem>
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

      {/* Modal Supprimer membre */}
      <Dialog open={showDeleteModal} onOpenChange={setShowDeleteModal}>
        <DialogContent className="max-w-sm mx-4">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-destructive">
              <Trash2 className="h-5 w-5" />
              Supprimer le membre
            </DialogTitle>
            <DialogDescription>
              Êtes-vous sûr de vouloir supprimer {selectedMember?.firstName} {selectedMember?.lastName} ?
              Cette action est irréversible.
            </DialogDescription>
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

export default ParametresPage;
