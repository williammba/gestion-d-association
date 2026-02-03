import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle
} from '@/components/ui/dialog';
import { SectionHeader } from '@/components/SectionHeader';
import { MemberAvatar } from '@/components/MemberAvatar';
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
  FileText
} from 'lucide-react';
import { cn } from '@/lib/utils';

const SeancesPage = () => {
  const [selectedSeance, setSelectedSeance] = useState<Seance | null>(null);

  const prochaineSeance = seances.find(s => s.status === 'planifiee');
  const seancesPassees = seances.filter(s => s.status !== 'planifiee');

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

  return (
    <div className="min-h-screen pb-20">
      {/* Header */}
      <div className="bg-primary px-4 pt-6 pb-4">
        <h1 className="text-xl font-bold text-primary-foreground mb-2">Séances</h1>
        <p className="text-sm text-primary-foreground/80">
          Réunions et présences
        </p>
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
                  {getStatusBadge(prochaineSeance.status)}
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
    </div>
  );
};

export default SeancesPage;
