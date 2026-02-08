import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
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
  DialogFooter,
  DialogDescription
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { SectionHeader } from '@/components/SectionHeader';
import { MemberAvatar } from '@/components/MemberAvatar';
import { MemberSearchSelect } from '@/components/MemberSearchSelect';
import { useAuth } from '@/contexts/AuthContext';
import { useMembers } from '@/hooks/useMembers';
import { 
  useSeances, 
  useAddSeance, 
  useUpdateSeance, 
  useDeleteSeance,
  useUpdatePresences 
} from '@/hooks/useSeances';
import { 
  formatDate, 
  getRoleLabel 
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
  Trash2,
  Save,
  Eye,
  Download
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { generatePvPdf } from '@/lib/generatePdf';

const SeancesPage = () => {
  const { isAdmin } = useAuth();
  const { data: members = [] } = useMembers();
  const { data: seancesList = [] } = useSeances();
  const addSeanceMutation = useAddSeance();
  const updateSeanceMutation = useUpdateSeance();
  const deleteSeanceMutation = useDeleteSeance();
  const updatePresencesMutation = useUpdatePresences();

  const [selectedSeance, setSelectedSeance] = useState<Seance | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showPvModal, setShowPvModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [pvContent, setPvContent] = useState('');
  const [pvSeance, setPvSeance] = useState<Seance | null>(null);

  // Form state
  const [formData, setFormData] = useState({
    date: '',
    heure: '15:00',
    lieu: '',
    presidentSeance: '',
    secretaireSeance: '',
    ordreJour: '',
  });

  // Presence editing
  const [editingPresences, setEditingPresences] = useState(false);
  const [presenceMap, setPresenceMap] = useState<Record<string, PresenceStatus>>({});

  const prochaineSeance = seancesList.find(s => s.status === 'planifiee');
  const seancesPassees = seancesList.filter(s => s.status !== 'planifiee');

  const getMemberById = (id: string) => members.find(m => m.id === id);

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

  const resetForm = () => {
    setFormData({
      date: '',
      heure: '15:00',
      lieu: '',
      presidentSeance: '',
      secretaireSeance: '',
      ordreJour: '',
    });
  };

  const handleAddSeance = async () => {
    await addSeanceMutation.mutateAsync({
      date: formData.date,
      heure: formData.heure,
      lieu: formData.lieu,
      presidentSeance: formData.presidentSeance,
      secretaireSeance: formData.secretaireSeance,
      ordreJour: formData.ordreJour.split('\n').filter(item => item.trim()),
      status: 'planifiee',
    });
    setShowAddModal(false);
    resetForm();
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

  const handleSaveEdit = async () => {
    if (!selectedSeance) return;
    
    await updateSeanceMutation.mutateAsync({
      id: selectedSeance.id,
      updates: {
        date: formData.date,
        heure: formData.heure,
        lieu: formData.lieu,
        presidentSeance: formData.presidentSeance,
        secretaireSeance: formData.secretaireSeance,
        ordreJour: formData.ordreJour.split('\n').filter(item => item.trim()),
      }
    });
    
    setShowEditModal(false);
    setSelectedSeance(null);
    resetForm();
  };

  const handleDeleteSeance = async (seanceId: string) => {
    if (confirm('Êtes-vous sûr de vouloir supprimer cette séance ?')) {
      await deleteSeanceMutation.mutateAsync(seanceId);
    }
  };

  const handleChangeStatus = async (seanceId: string, status: Seance['status']) => {
    await updateSeanceMutation.mutateAsync({
      id: seanceId,
      updates: { status }
    });
  };

  // PV Management
  const handleOpenPvEditor = (seance: Seance) => {
    setPvSeance(seance);
    setPvContent(seance.pvContent || '');
    setShowPvModal(true);
  };

  const handleSavePv = async () => {
    if (!pvSeance) return;
    await updateSeanceMutation.mutateAsync({
      id: pvSeance.id,
      updates: { pvContent: pvContent }
    });
    setShowPvModal(false);
    setPvSeance(null);
    setPvContent('');
  };

  const handleDeletePv = async () => {
    if (!pvSeance) return;
    if (confirm('Êtes-vous sûr de vouloir supprimer ce PV ?')) {
      await updateSeanceMutation.mutateAsync({
        id: pvSeance.id,
        updates: { pvContent: '' }
      });
      setShowPvModal(false);
      setPvSeance(null);
      setPvContent('');
    }
  };

  const handleDownloadPv = (seance: Seance) => {
    if (!seance.pvContent) return;
    const president = getMemberById(seance.presidentSeance);
    const secretaire = getMemberById(seance.secretaireSeance);
    const presences = seance.presences.map(p => {
      const m = getMemberById(p.memberId);
      return { name: m ? `${m.firstName} ${m.lastName}` : 'Inconnu', status: p.status };
    });
    const pdf = generatePvPdf({
      date: formatDate(seance.date),
      heure: seance.heure,
      lieu: seance.lieu,
      presidentSeance: president ? `${president.firstName} ${president.lastName}` : undefined,
      secretaireSeance: secretaire ? `${secretaire.firstName} ${secretaire.lastName}` : undefined,
      ordreJour: seance.ordreJour,
      pvContent: seance.pvContent,
      presences,
    });
    pdf.save(`PV_Reunion_${seance.date}.pdf`);
  };

  // Presence management
  const handleStartPresenceEdit = (seance: Seance) => {
    const map: Record<string, PresenceStatus> = {};
    seance.presences.forEach(p => {
      map[p.memberId] = p.status;
    });
    // Initialize all members not yet in presences
    members.forEach(m => {
      if (!map[m.id]) {
        map[m.id] = 'absent';
      }
    });
    setPresenceMap(map);
    setEditingPresences(true);
    setSelectedSeance(seance);
  };

  const handleSavePresences = async () => {
    if (!selectedSeance) return;
    const presences = Object.entries(presenceMap).map(([memberId, status]) => ({
      memberId,
      status,
    }));
    await updatePresencesMutation.mutateAsync({
      seanceId: selectedSeance.id,
      presences,
    });
    setEditingPresences(false);
    setSelectedSeance(null);
  };

  const handleViewDetail = (seance: Seance) => {
    setSelectedSeance(seance);
    setShowDetailModal(true);
  };

  return (
    <div className="min-h-screen pb-20">
      {/* Header */}
      <div className="bg-primary px-4 pt-6 pb-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-primary-foreground mb-1">Séances</h1>
            <p className="text-sm text-primary-foreground/80">
              Réunions, présences et PV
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
                  {getMemberById(prochaineSeance.presidentSeance) && (
                    <div className="flex items-center gap-3">
                      <MemberAvatar 
                        member={getMemberById(prochaineSeance.presidentSeance)!} 
                        size="sm" 
                      />
                      <div>
                        <p className="text-xs text-muted-foreground">Président de séance</p>
                        <p className="text-sm font-medium">
                          {getMemberById(prochaineSeance.presidentSeance)!.firstName}{' '}
                          {getMemberById(prochaineSeance.presidentSeance)!.lastName}
                        </p>
                      </div>
                    </div>
                  )}
                  {getMemberById(prochaineSeance.secretaireSeance) && (
                    <div className="flex items-center gap-3">
                      <MemberAvatar 
                        member={getMemberById(prochaineSeance.secretaireSeance)!} 
                        size="sm" 
                      />
                      <div>
                        <p className="text-xs text-muted-foreground">Secrétaire de séance</p>
                        <p className="text-sm font-medium">
                          {getMemberById(prochaineSeance.secretaireSeance)!.firstName}{' '}
                          {getMemberById(prochaineSeance.secretaireSeance)!.lastName}
                        </p>
                      </div>
                    </div>
                  )}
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
                      variant="outline"
                      onClick={() => handleStartPresenceEdit(prochaineSeance)}
                    >
                      <Users className="h-4 w-4 mr-1" />
                      Présences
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
              >
                <CardContent className="p-3">
                  <div className="flex items-center justify-between">
                    <div 
                      className="flex items-center gap-3 flex-1"
                      onClick={() => handleViewDetail(seance)}
                    >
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
                          {seance.pvContent && (
                            <Badge variant="outline" className="text-[10px] px-1 py-0">
                              <FileText className="h-2.5 w-2.5 mr-0.5" />
                              PV
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      {getStatusBadge(seance.status)}
                      {isAdmin && (
                        <>
                          <Button 
                            size="sm" 
                            variant="ghost" 
                            className="h-8 w-8 p-0"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleOpenPvEditor(seance);
                            }}
                          >
                            <FileText className="h-4 w-4 text-primary" />
                          </Button>
                          <Button 
                            size="sm" 
                            variant="ghost" 
                            className="h-8 w-8 p-0"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleEditSeance(seance);
                            }}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button 
                            size="sm" 
                            variant="ghost" 
                            className="h-8 w-8 p-0 text-destructive"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteSeance(seance.id);
                            }}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </>
                      )}
                      <ChevronRight className="h-4 w-4 text-muted-foreground" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
            {seancesPassees.length === 0 && (
              <p className="text-center text-muted-foreground py-8 text-sm">
                Aucune séance passée
              </p>
            )}
          </div>
        </section>
      </div>

      {/* Modal détail séance */}
      <Dialog open={showDetailModal} onOpenChange={setShowDetailModal}>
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

              {/* Ordre du jour */}
              {selectedSeance.ordreJour.length > 0 && (
                <div>
                  <h4 className="font-medium mb-2 flex items-center gap-2">
                    <FileText className="h-4 w-4 text-primary" />
                    Ordre du jour
                  </h4>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    {selectedSeance.ordreJour.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-primary">{idx + 1}.</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* PV Content */}
              {selectedSeance.pvContent && (
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium flex items-center gap-2">
                      <FileText className="h-4 w-4 text-primary" />
                      Procès-verbal
                    </h4>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleDownloadPv(selectedSeance)}
                    >
                      <Download className="h-4 w-4 mr-1" />
                      PDF
                    </Button>
                  </div>
                  <div className="bg-muted/30 rounded-lg p-3 text-sm whitespace-pre-wrap">
                    {selectedSeance.pvContent}
                  </div>
                </div>
              )}

              {/* Présences */}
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

              {isAdmin && (
                <div className="border-t pt-3 flex gap-2">
                  <Button 
                    size="sm" 
                    variant="outline" 
                    className="flex-1"
                    onClick={() => {
                      setShowDetailModal(false);
                      handleStartPresenceEdit(selectedSeance);
                    }}
                  >
                    <Users className="h-4 w-4 mr-1" />
                    Modifier présences
                  </Button>
                  <Button 
                    size="sm"
                    className="flex-1"
                    onClick={() => {
                      setShowDetailModal(false);
                      handleOpenPvEditor(selectedSeance);
                    }}
                  >
                    <FileText className="h-4 w-4 mr-1" />
                    {selectedSeance.pvContent ? 'Modifier PV' : 'Rédiger PV'}
                  </Button>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Modal PV Editor */}
      <Dialog open={showPvModal} onOpenChange={setShowPvModal}>
        <DialogContent className="max-w-lg mx-4 max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-primary" />
              {pvSeance?.pvContent ? 'Modifier le PV' : 'Rédiger le PV'}
            </DialogTitle>
            <DialogDescription>
              Procès-verbal de la séance du {pvSeance && formatDate(pvSeance.date)}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            {/* PV Template hint */}
            {!pvContent && (
              <div className="bg-muted/50 rounded-lg p-3 text-xs text-muted-foreground">
                <p className="font-medium mb-1">Modèle de PV :</p>
                <p>1. Date, heure et lieu de la réunion</p>
                <p>2. Membres présents / absents / excusés</p>
                <p>3. Lecture et adoption du PV précédent</p>
                <p>4. Points abordés (selon l'ordre du jour)</p>
                <p>5. Décisions prises</p>
                <p>6. Questions diverses</p>
                <p>7. Date de la prochaine séance</p>
              </div>
            )}

            <Textarea 
              placeholder="Rédigez le procès-verbal ici...&#10;&#10;PROCÈS-VERBAL DE LA RÉUNION&#10;&#10;Date : ...&#10;Heure : ...&#10;Lieu : ...&#10;&#10;Membres présents : ...&#10;Membres absents : ...&#10;Membres excusés : ...&#10;&#10;ORDRE DU JOUR&#10;1. ...&#10;&#10;DÉROULEMENT DE LA SÉANCE&#10;..."
              value={pvContent}
              onChange={(e) => setPvContent(e.target.value)}
              rows={15}
              className="font-mono text-sm"
            />
            
            <p className="text-xs text-muted-foreground text-right">
              {pvContent.length} caractères
            </p>
          </div>

          <DialogFooter className="gap-2">
            {pvSeance?.pvContent && (
              <>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => pvSeance && handleDownloadPv(pvSeance)}
                >
                  <Download className="h-4 w-4 mr-1" />
                  Télécharger PDF
                </Button>
                <Button 
                  variant="destructive" 
                  size="sm"
                  onClick={handleDeletePv}
                >
                  <Trash2 className="h-4 w-4 mr-1" />
                  Supprimer PV
                </Button>
              </>
            )}
            <Button variant="outline" onClick={() => setShowPvModal(false)}>
              Annuler
            </Button>
            <Button onClick={handleSavePv} disabled={!pvContent.trim()}>
              <Save className="h-4 w-4 mr-1" />
              Enregistrer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Modal Présences */}
      <Dialog open={editingPresences} onOpenChange={setEditingPresences}>
        <DialogContent className="max-w-md mx-4 max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Users className="h-5 w-5 text-primary" />
              Feuille de présence
            </DialogTitle>
            <DialogDescription>
              {selectedSeance && `Séance du ${formatDate(selectedSeance.date)}`}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-2 max-h-[50vh] overflow-y-auto">
            {members.map(member => (
              <div 
                key={member.id}
                className="flex items-center justify-between p-2 rounded-lg bg-muted/30"
              >
                <div className="flex items-center gap-2">
                  <MemberAvatar member={member} size="sm" />
                  <span className="text-sm">
                    {member.firstName} {member.lastName}
                  </span>
                </div>
                <Select
                  value={presenceMap[member.id] || 'absent'}
                  onValueChange={(v) => setPresenceMap(prev => ({
                    ...prev,
                    [member.id]: v as PresenceStatus
                  }))}
                >
                  <SelectTrigger className="w-28 h-8">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="present">Présent</SelectItem>
                    <SelectItem value="absent">Absent</SelectItem>
                    <SelectItem value="excuse">Excusé</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            ))}
          </div>

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setEditingPresences(false)}>
              Annuler
            </Button>
            <Button onClick={handleSavePresences}>
              <Save className="h-4 w-4 mr-1" />
              Enregistrer
            </Button>
          </DialogFooter>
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
