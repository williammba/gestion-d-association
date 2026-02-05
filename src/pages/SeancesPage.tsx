import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader,
  DialogTitle,
  DialogFooter
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { SectionHeader } from '@/components/SectionHeader';
import { MemberAvatar } from '@/components/MemberAvatar';
import { MemberSearchSelect } from '@/components/MemberSearchSelect';
import { useAuth } from '@/contexts/AuthContext';
import { 
  seances, 
  members,
  getMemberById, 
  getMemberFullName,
  formatDate 
} from '@/data/mockData';
import { Seance, PresenceStatus } from '@/types';
import { 
  Calendar, 
  Clock, 
  MapPin, 
  Users,
  CheckCircle2,
  XCircle,
  AlertCircle,
  ChevronRight,
  FileText,
  Plus,
  Edit,
  Trash2
} from 'lucide-react';
import { cn } from '@/lib/utils';

const SeancesPage = () => {
  const { isAdmin } = useAuth();
  const [selectedSeance, setSelectedSeance] = useState<Seance | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [seancesList, setSeancesList] = useState<Seance[]>(seances);

  // Form state
  const [formData, setFormData] = useState({
    date: '',
    heure: '15:00',
    lieu: '',
    presidentSeance: '',
    secretaireSeance: '',
    ordreJour: '',
  });

  const prochaineSeance = seancesList.find(s => s.status === 'planifiee');
  const seancesPassees = seancesList.filter(s => s.status !== 'planifiee');

  const getPresenceCount = (seance: Seance) => {
    const presents = seance.presences.filter(p => p.status === 'present').length;
    return `${presents}/${seance.presences.length}`;
  };

  const getStatusBadge = (status: Seance['status']) => {
    switch (status) {
      case 'planifiee':
        return <Badge className="bg-secondary text-secondary-foreground">Planifiée</Badge>;
      case 'terminee':
        return <Badge className="bg-primary text-primary-foreground">Terminée</Badge>;
      case 'annulee':
        return <Badge variant="destructive">Annulée</Badge>;
    }
  };

  const getPresenceIcon = (status: PresenceStatus) => {
    switch (status) {
      case 'present':
        return <CheckCircle2 className="h-4 w-4 text-primary" />;
      case 'absent':
        return <XCircle className="h-4 w-4 text-accent" />;
      case 'excuse':
        return <AlertCircle className="h-4 w-4 text-secondary-foreground" />;
    }
  };

  const handleAddSeance = () => {
    const newSeance: Seance = {
      id: Date.now().toString(),
      date: formData.date,
      heure: formData.heure,
      lieu: formData.lieu,
      presidentSeance: formData.presidentSeance,
      secretaireSeance: formData.secretaireSeance,
      ordreJour: formData.ordreJour.split('\n').filter(item => item.trim()),
      status: 'planifiee',
      presences: [],
    };
    
    setSeancesList([newSeance, ...seancesList]);
    setShowAddModal(false);
    setFormData({
      date: '',
      heure: '15:00',
      lieu: '',
      presidentSeance: '',
      secretaireSeance: '',
      ordreJour: '',
    });
  };

  const handleEditSeance = (seance: Seance) => {
    setSelectedSeance(seance);
    setFormData({
      date: seance.date,
      heure: seance.heure,
      lieu: seance.lieu,
      presidentSeance: seance.presidentSeance,
      secretaireSeance: seance.secretaireSeance,
      ordreJour: seance.ordreJour.join('\n'),
    });
    setShowEditModal(true);
  };

  const handleSaveEdit = () => {
    if (!selectedSeance) return;
    
    setSeancesList(seancesList.map(s => {
      if (s.id === selectedSeance.id) {
        return {
          ...s,
          date: formData.date,
          heure: formData.heure,
          lieu: formData.lieu,
          presidentSeance: formData.presidentSeance,
          secretaireSeance: formData.secretaireSeance,
          ordreJour: formData.ordreJour.split('\n').filter(item => item.trim()),
        };
      }
      return s;
    }));
    
    setShowEditModal(false);
    setSelectedSeance(null);
  };

  const handleDeleteSeance = (seanceId: string) => {
    if (confirm('Êtes-vous sûr de vouloir supprimer cette séance ?')) {
      setSeancesList(seancesList.filter(s => s.id !== seanceId));
    }
  };

  const handleChangeStatus = (seanceId: string, status: Seance['status']) => {
    setSeancesList(seancesList.map(s => {
      if (s.id === seanceId) {
        return { ...s, status };
      }
      return s;
    }));
  };

  return (
    <div className="min-h-screen pb-20">
      {/* Header */}
      <div className="bg-primary px-4 pt-6 pb-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-primary-foreground mb-1">Séances</h1>
            <p className="text-sm text-primary-foreground/80">
              Réunions et présences
            </p>
          </div>
          {isAdmin && (
            <Button size="sm" variant="secondary" onClick={() => setShowAddModal(true)}>
              <Plus className="h-4 w-4 mr-1" />
              Planifier
            </Button>
          )}
        </div>
      </div>

      <div className="px-4 py-4 space-y-6">
        {/* Prochaine séance */}
        {prochaineSeance && (
          <section>
            <SectionHeader title="Prochaine Séance" icon={Calendar} />
            <Card className="border-primary">
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <p className="text-lg font-bold text-foreground">
                      {formatDate(prochaineSeance.date)}
                    </p>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                      <Clock className="h-4 w-4" />
                      <span>{prochaineSeance.heure}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                      <MapPin className="h-4 w-4" />
                      <span>{prochaineSeance.lieu}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {getStatusBadge(prochaineSeance.status)}
                    {isAdmin && (
                      <Button 
                        size="sm" 
                        variant="ghost"
                        onClick={() => handleEditSeance(prochaineSeance)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </div>

                <div className="border-t pt-3 space-y-2">
                  <div className="flex items-center gap-3">
                    {getMemberById(prochaineSeance.presidentSeance) && (
                      <>
                        <MemberAvatar 
                          member={getMemberById(prochaineSeance.presidentSeance)!} 
                          size="sm" 
                        />
                        <div>
                          <p className="text-xs text-muted-foreground">Président de séance</p>
                          <p className="text-sm font-medium">
                            {getMemberFullName(getMemberById(prochaineSeance.presidentSeance)!)}
                          </p>
                        </div>
                      </>
                    )}
                  </div>
                  <div className="flex items-center gap-3">
                    {getMemberById(prochaineSeance.secretaireSeance) && (
                      <>
                        <MemberAvatar 
                          member={getMemberById(prochaineSeance.secretaireSeance)!} 
                          size="sm" 
                        />
                        <div>
                          <p className="text-xs text-muted-foreground">Secrétaire de séance</p>
                          <p className="text-sm font-medium">
                            {getMemberFullName(getMemberById(prochaineSeance.secretaireSeance)!)}
                          </p>
                        </div>
                      </>
                    )}
                  </div>
                </div>

                <div className="border-t pt-3 mt-3">
                  <p className="text-sm font-medium mb-2 flex items-center gap-2">
                    <FileText className="h-4 w-4 text-primary" />
                    Ordre du jour
                  </p>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    {prochaineSeance.ordreJour.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-primary">{idx + 1}.</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {isAdmin && (
                  <div className="border-t pt-3 mt-3 flex gap-2">
                    <Button 
                      size="sm" 
                      className="flex-1"
                      onClick={() => handleChangeStatus(prochaineSeance.id, 'terminee')}
                    >
                      <CheckCircle2 className="h-4 w-4 mr-1" />
                      Terminer
                    </Button>
                    <Button 
                      size="sm" 
                      variant="destructive"
                      onClick={() => handleChangeStatus(prochaineSeance.id, 'annulee')}
                    >
                      <XCircle className="h-4 w-4 mr-1" />
                      Annuler
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </section>
        )}

        {/* Historique */}
        <section>
          <SectionHeader 
            title="Historique des Séances" 
            icon={Calendar}
            action={
              <Badge variant="secondary">{seancesPassees.length}</Badge>
            }
          />
          <div className="space-y-2">
            {seancesPassees.map(seance => (
              <Card 
                key={seance.id}
                className="cursor-pointer hover:shadow-md transition-shadow"
                onClick={() => setSelectedSeance(seance)}
              >
                <CardContent className="p-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center">
                        <Calendar className="h-5 w-5 text-muted-foreground" />
                      </div>
                      <div>
                        <p className="font-medium text-foreground text-sm">
                          {formatDate(seance.date)}
                        </p>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <Users className="h-3 w-3" />
                          <span>Présences : {getPresenceCount(seance)}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {getStatusBadge(seance.status)}
                      <ChevronRight className="h-4 w-4 text-muted-foreground" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      </div>

      {/* Modal détail séance */}
      <Dialog open={!!selectedSeance} onOpenChange={() => setSelectedSeance(null)}>
        <DialogContent className="max-w-md mx-4 max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <span>Séance du {selectedSeance && formatDate(selectedSeance.date)}</span>
              {selectedSeance && getStatusBadge(selectedSeance.status)}
            </DialogTitle>
          </DialogHeader>

          {selectedSeance && (
            <div className="space-y-4">
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <div className="flex items-center gap-1">
                  <Clock className="h-4 w-4" />
                  <span>{selectedSeance.heure}</span>
                </div>
                <div className="flex items-center gap-1">
                  <MapPin className="h-4 w-4" />
                  <span>{selectedSeance.lieu}</span>
                </div>
              </div>

              <div>
                <h4 className="font-medium mb-2 flex items-center gap-2">
                  <Users className="h-4 w-4 text-primary" />
                  Feuille de présence
                </h4>
                <div className="space-y-1 max-h-[300px] overflow-y-auto">
                  {selectedSeance.presences.map(presence => {
                    const member = getMemberById(presence.memberId);
                    if (!member) return null;
                    return (
                      <div 
                        key={presence.memberId}
                        className={cn(
                          'flex items-center justify-between p-2 rounded-lg',
                          presence.status === 'present' && 'bg-primary/5',
                          presence.status === 'absent' && 'bg-accent/5',
                          presence.status === 'excuse' && 'bg-secondary/20'
                        )}
                      >
                        <div className="flex items-center gap-2">
                          <MemberAvatar member={member} size="sm" />
                          <span className="text-sm">
                            {member.firstName} {member.lastName}
                          </span>
                        </div>
                        {getPresenceIcon(presence.status)}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex gap-3 text-xs text-muted-foreground justify-center border-t pt-3">
                <div className="flex items-center gap-1">
                  <CheckCircle2 className="h-3 w-3 text-primary" />
                  <span>Présent</span>
                </div>
                <div className="flex items-center gap-1">
                  <AlertCircle className="h-3 w-3 text-secondary-foreground" />
                  <span>Excusé</span>
                </div>
                <div className="flex items-center gap-1">
                  <XCircle className="h-3 w-3 text-accent" />
                  <span>Absent</span>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Modal Ajouter séance */}
      <Dialog open={showAddModal} onOpenChange={setShowAddModal}>
        <DialogContent className="max-w-md mx-4">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Plus className="h-5 w-5 text-primary" />
              Planifier une séance
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Date</Label>
                <Input 
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({...formData, date: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label>Heure</Label>
                <Input 
                  type="time"
                  value={formData.heure}
                  onChange={(e) => setFormData({...formData, heure: e.target.value})}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Lieu</Label>
              <Input 
                placeholder="Adresse du lieu de réunion"
                value={formData.lieu}
                onChange={(e) => setFormData({...formData, lieu: e.target.value})}
              />
            </div>

            <div className="space-y-2">
              <Label>Président de séance</Label>
              <MemberSearchSelect
                members={members}
                value={formData.presidentSeance}
                onValueChange={(v) => setFormData({...formData, presidentSeance: v})}
                placeholder="Sélectionner le président"
              />
            </div>

            <div className="space-y-2">
              <Label>Secrétaire de séance</Label>
              <MemberSearchSelect
                members={members}
                value={formData.secretaireSeance}
                onValueChange={(v) => setFormData({...formData, secretaireSeance: v})}
                placeholder="Sélectionner le secrétaire"
              />
            </div>

            <div className="space-y-2">
              <Label>Ordre du jour (un point par ligne)</Label>
              <Textarea 
                placeholder="Lecture du compte-rendu&#10;Tontine de présence&#10;Tontine hebdomadaire&#10;..."
                value={formData.ordreJour}
                onChange={(e) => setFormData({...formData, ordreJour: e.target.value})}
                rows={5}
              />
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setShowAddModal(false)}>
              Annuler
            </Button>
            <Button 
              onClick={handleAddSeance}
              disabled={!formData.date || !formData.lieu}
            >
              Planifier
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Modal Modifier séance */}
      <Dialog open={showEditModal} onOpenChange={setShowEditModal}>
        <DialogContent className="max-w-md mx-4">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Edit className="h-5 w-5 text-primary" />
              Modifier la séance
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Date</Label>
                <Input 
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({...formData, date: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label>Heure</Label>
                <Input 
                  type="time"
                  value={formData.heure}
                  onChange={(e) => setFormData({...formData, heure: e.target.value})}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Lieu</Label>
              <Input 
                placeholder="Adresse du lieu de réunion"
                value={formData.lieu}
                onChange={(e) => setFormData({...formData, lieu: e.target.value})}
              />
            </div>

            <div className="space-y-2">
              <Label>Président de séance</Label>
              <MemberSearchSelect
                members={members}
                value={formData.presidentSeance}
                onValueChange={(v) => setFormData({...formData, presidentSeance: v})}
                placeholder="Sélectionner le président"
              />
            </div>

            <div className="space-y-2">
              <Label>Secrétaire de séance</Label>
              <MemberSearchSelect
                members={members}
                value={formData.secretaireSeance}
                onValueChange={(v) => setFormData({...formData, secretaireSeance: v})}
                placeholder="Sélectionner le secrétaire"
              />
            </div>

            <div className="space-y-2">
              <Label>Ordre du jour (un point par ligne)</Label>
              <Textarea 
                placeholder="Lecture du compte-rendu&#10;Tontine de présence&#10;Tontine hebdomadaire&#10;..."
                value={formData.ordreJour}
                onChange={(e) => setFormData({...formData, ordreJour: e.target.value})}
                rows={5}
              />
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setShowEditModal(false)}>
              Annuler
            </Button>
            <Button 
              onClick={handleSaveEdit}
              disabled={!formData.date || !formData.lieu}
            >
              Enregistrer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SeancesPage;
