import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from '@/components/ui/select';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription,
} from '@/components/ui/dialog';
import { MemberAvatar } from '@/components/MemberAvatar';
import { useAuth } from '@/contexts/AuthContext';
import { useMembers } from '@/hooks/useMembers';
import { useNouvellesFamille, useAddNouvelleFamille, useUpdateNouvelleFamille, useDeleteNouvelleFamille } from '@/hooks/useNouvellesFamille';
import { NouvelleFamille, EventType } from '@/types';
import { formatCurrency, formatDate, getEventTypeLabel } from '@/data/mockData';
import {
  Heart, Baby, Award, Users, FileText, Plus, Edit, Trash2
} from 'lucide-react';

const getNouvelleIcon = (type: EventType) => {
  switch (type) {
    case 'naissance': return { icon: Baby, color: 'text-primary', bg: 'bg-primary/10' };
    case 'mariage': return { icon: Heart, color: 'text-pink-500', bg: 'bg-pink-100' };
    case 'deces': return { icon: Users, color: 'text-muted-foreground', bg: 'bg-muted' };
    case 'promotion': return { icon: Award, color: 'text-yellow-600', bg: 'bg-yellow-100' };
    default: return { icon: FileText, color: 'text-muted-foreground', bg: 'bg-muted' };
  }
};

const NouvellesFamillePage = () => {
  const { isAdmin } = useAuth();
  const { data: members = [] } = useMembers();
  const { data: nouvelles = [] } = useNouvellesFamille();
  const addNouvelle = useAddNouvelleFamille();
  const updateNouvelle = useUpdateNouvelleFamille();
  const deleteNouvelle = useDeleteNouvelleFamille();

  const [showModal, setShowModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [form, setForm] = useState({
    memberId: '', type: 'naissance' as EventType, titre: '',
    description: '', date: new Date().toISOString().split('T')[0],
    montantSolidarite: '',
  });

  const resetForm = () => {
    setForm({ memberId: '', type: 'naissance', titre: '', description: '', date: new Date().toISOString().split('T')[0], montantSolidarite: '' });
    setEditingId(null);
  };

  const handleOpenEdit = (n: NouvelleFamille) => {
    setEditingId(n.id);
    setForm({
      memberId: n.memberId, type: n.type, titre: n.titre,
      description: n.description, date: n.date,
      montantSolidarite: n.montantSolidarite ? String(n.montantSolidarite) : '',
    });
    setShowModal(true);
  };

  const handleSave = async () => {
    const data = {
      memberId: form.memberId, type: form.type, titre: form.titre,
      description: form.description, date: form.date,
      montantSolidarite: form.montantSolidarite ? Number(form.montantSolidarite) : undefined,
    };

    if (editingId) {
      await updateNouvelle.mutateAsync({ id: editingId, updates: data });
    } else {
      await addNouvelle.mutateAsync(data);
    }
    setShowModal(false);
    resetForm();
  };

  const handleDelete = async () => {
    if (!deletingId) return;
    await deleteNouvelle.mutateAsync(deletingId);
    setShowDeleteConfirm(false);
    setDeletingId(null);
  };

  return (
    <div className="min-h-screen pb-20">
      <div className="bg-primary px-4 pt-6 pb-4">
        <h1 className="text-xl font-bold text-primary-foreground mb-2">Nouvelles de Famille</h1>
        <p className="text-sm text-primary-foreground/80">Événements importants des membres</p>
      </div>

      <div className="px-4 py-4 space-y-4">
        {isAdmin && (
          <Button onClick={() => { resetForm(); setShowModal(true); }} className="w-full">
            <Plus className="h-4 w-4 mr-2" />
            Ajouter une nouvelle
          </Button>
        )}

        {nouvelles.length === 0 ? (
          <div className="text-center py-12">
            <Heart className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground">Aucune nouvelle de famille</p>
          </div>
        ) : (
          nouvelles.map(nouvelle => {
            const member = members.find(m => m.id === nouvelle.memberId);
            const { icon: Icon, color, bg } = getNouvelleIcon(nouvelle.type);

            return (
              <Card key={nouvelle.id}>
                <CardContent className="p-4">
                  <div className="flex gap-3">
                    <div className={`h-10 w-10 rounded-full ${bg} flex items-center justify-center flex-shrink-0`}>
                      <Icon className={`h-5 w-5 ${color}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <h3 className="font-semibold text-sm">{nouvelle.titre}</h3>
                        <Badge variant="outline" className="text-[10px]">{getEventTypeLabel(nouvelle.type)}</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">{nouvelle.description}</p>
                      <div className="flex items-center gap-2 mt-2">
                        {member && (
                          <div className="flex items-center gap-1">
                            <MemberAvatar member={member} size="sm" />
                            <span className="text-xs text-muted-foreground">{member.firstName} {member.lastName}</span>
                          </div>
                        )}
                        <span className="text-xs text-muted-foreground">• {formatDate(nouvelle.date)}</span>
                      </div>
                      {nouvelle.montantSolidarite && (
                        <Badge className="mt-2 bg-primary/10 text-primary border-0 text-xs">
                          Solidarité : {formatCurrency(nouvelle.montantSolidarite)}
                        </Badge>
                      )}

                      {isAdmin && (
                        <div className="flex gap-1 mt-2">
                          <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={() => handleOpenEdit(nouvelle)}>
                            <Edit className="h-3 w-3 mr-1" /> Modifier
                          </Button>
                          <Button variant="ghost" size="sm" className="h-7 text-xs text-destructive"
                            onClick={() => { setDeletingId(nouvelle.id); setShowDeleteConfirm(true); }}>
                            <Trash2 className="h-3 w-3 mr-1" /> Supprimer
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>

      {/* Add/Edit Modal */}
      <Dialog open={showModal} onOpenChange={setShowModal}>
        <DialogContent className="max-w-md mx-4 max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingId ? 'Modifier' : 'Ajouter'} une nouvelle</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Membre concerné</Label>
              <Select value={form.memberId} onValueChange={v => setForm({ ...form, memberId: v })}>
                <SelectTrigger><SelectValue placeholder="Sélectionner un membre" /></SelectTrigger>
                <SelectContent>
                  {members.filter(m => m.status === 'actif').map(m => (
                    <SelectItem key={m.id} value={m.id}>{m.firstName} {m.lastName}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Type d'événement</Label>
              <Select value={form.type} onValueChange={v => setForm({ ...form, type: v as EventType })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="naissance">Naissance</SelectItem>
                  <SelectItem value="mariage">Mariage</SelectItem>
                  <SelectItem value="deces">Décès</SelectItem>
                  <SelectItem value="promotion">Promotion</SelectItem>
                  <SelectItem value="autre">Autre</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Titre</Label>
              <Input value={form.titre} onChange={e => setForm({ ...form, titre: e.target.value })} placeholder="Titre de l'événement" />
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Description..." />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Date</Label>
                <Input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Montant solidarité</Label>
                <Input type="number" value={form.montantSolidarite} onChange={e => setForm({ ...form, montantSolidarite: e.target.value })} placeholder="0" />
              </div>
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setShowModal(false)}>Annuler</Button>
            <Button onClick={handleSave} disabled={!form.memberId || !form.titre || !form.description}>
              {editingId ? 'Modifier' : 'Ajouter'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirm */}
      <Dialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
        <DialogContent className="max-w-sm mx-4">
          <DialogHeader>
            <DialogTitle className="text-destructive">Supprimer</DialogTitle>
            <DialogDescription>Êtes-vous sûr de vouloir supprimer cette nouvelle ?</DialogDescription>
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

export default NouvellesFamillePage;
