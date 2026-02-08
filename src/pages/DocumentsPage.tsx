import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { SectionHeader } from '@/components/SectionHeader';
import { 
  FileText, 
  Download, 
  Book, 
  Users, 
  FileCheck,
  Upload,
  Calendar
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { formatDate } from '@/data/mockData';
import { generateDocumentPdf } from '@/lib/generatePdf';

interface Document {
  id: string;
  type: 'statuts' | 'reglement' | 'liste_membres' | 'pv_reunion';
  titre: string;
  description?: string;
  fileName: string;
  uploadedAt: string;
  content?: string;
}

const mockDocuments: Document[] = [
  {
    id: 'd1',
    type: 'statuts',
    titre: 'Statuts de l\'Association AJBA',
    description: 'Document officiel définissant les règles et l\'organisation de l\'association.',
    fileName: 'statuts_ajba_2024.pdf',
    uploadedAt: '2024-01-15',
    content: `STATUTS DE L'ASSOCIATION AJBA\n\nTITRE I - DÉNOMINATION, OBJET, SIÈGE, DURÉE\n\nArticle 1 : Il est fondé entre les adhérents aux présents statuts une association dénommée Association des Jeunes du Bloc A (AJBA).\n\nArticle 2 : L'association a pour objet la solidarité entre ses membres, l'entraide financière par le biais de tontines et de caisses d'épargne.\n\nArticle 3 : Le siège social est fixé à Douala, Cameroun.\n\nArticle 4 : La durée de l'association est illimitée.\n\nTITRE II - MEMBRES\n\nArticle 5 : L'association se compose de membres actifs qui participent régulièrement aux activités.\n\nArticle 6 : La qualité de membre se perd par démission, radiation ou décès.\n\nTITRE III - ADMINISTRATION\n\nArticle 7 : L'association est dirigée par un bureau exécutif composé du Président, Vice-Président, Secrétaire, Secrétaire Adjoint, Trésorier, Commissaires et Senseurs.\n\nArticle 8 : Les membres du bureau sont élus pour un mandat de deux ans renouvelable.`,
  },
  {
    id: 'd2',
    type: 'reglement',
    titre: 'Règlement Intérieur',
    description: 'Règles de fonctionnement interne et sanctions applicables.',
    fileName: 'reglement_interieur_ajba.pdf',
    uploadedAt: '2024-01-15',
    content: `RÈGLEMENT INTÉRIEUR DE L'ASSOCIATION AJBA\n\nCHAPITRE I - DISPOSITIONS GÉNÉRALES\n\nArticle 1 : Le présent règlement intérieur complète les statuts de l'association AJBA.\n\nCHAPITRE II - COTISATIONS ET TONTINES\n\nArticle 2 : Chaque membre doit s'acquitter de ses cotisations hebdomadaires.\n\nArticle 3 : La tontine hebdomadaire est obligatoire pour tous les membres actifs.\n\nArticle 4 : La tontine de présence est attribuée lors de chaque séance.\n\nCHAPITRE III - SANCTIONS\n\nArticle 5 : Toute absence non justifiée entraîne une amende.\n\nArticle 6 : Le retard dans le paiement des cotisations entraîne des pénalités.\n\nCHAPITRE IV - BANQUES\n\nArticle 7 : La banque scolaire permet l'épargne pour la rentrée scolaire.\n\nArticle 8 : La banque annuelle permet l'épargne sur l'année civile.\n\nArticle 9 : Les emprunts sont soumis à un taux d'intérêt défini par le bureau.`,
  },
  {
    id: 'd3',
    type: 'liste_membres',
    titre: 'Liste des Membres 2026',
    description: 'Liste complète des membres actifs de l\'association.',
    fileName: 'liste_membres_2026.pdf',
    uploadedAt: '2026-01-10',
  },
  {
    id: 'd4',
    type: 'pv_reunion',
    titre: 'PV Réunion - Janvier 2026',
    description: 'Procès-verbal de la réunion ordinaire du 25 janvier 2026.',
    fileName: 'pv_reunion_25_01_2026.pdf',
    uploadedAt: '2026-01-26',
    content: `PROCÈS-VERBAL DE LA RÉUNION DU 25 JANVIER 2026\n\nDate : 25 janvier 2026\nHeure : 15h00\nLieu : Salle communautaire\n\nMembres présents : 22/25\n\nORDRE DU JOUR\n1. Lecture et adoption du PV précédent\n2. Tontine de présence\n3. Tontine hebdomadaire\n4. Questions diverses\n\nDÉROULEMENT\nLa séance est ouverte à 15h10 par le Président.\nLe PV de la réunion précédente est adopté à l'unanimité.\nLa tontine de présence est attribuée au membre tiré au sort.\nLes cotisations hebdomadaires sont collectées.`,
  },
  {
    id: 'd5',
    type: 'pv_reunion',
    titre: 'PV Réunion - Décembre 2025',
    description: 'Procès-verbal de la réunion de fin d\'année.',
    fileName: 'pv_reunion_20_12_2025.pdf',
    uploadedAt: '2025-12-21',
    content: `PROCÈS-VERBAL DE LA RÉUNION DU 20 DÉCEMBRE 2025\n\nDate : 20 décembre 2025\nHeure : 15h00\nLieu : Salle communautaire\n\nMembres présents : 24/25\n\nORDRE DU JOUR\n1. Bilan de l'année 2025\n2. Distribution banque annuelle\n3. Nouvelles inscriptions\n4. Programme 2026\n\nDÉROULEMENT\nLe Président ouvre la séance et présente le bilan de l'année.\nLes fonds de la banque annuelle sont distribués aux membres.\nLe programme des activités 2026 est présenté et adopté.`,
  },
];

const getDocumentIcon = (type: Document['type']) => {
  switch (type) {
    case 'statuts': return Book;
    case 'reglement': return FileCheck;
    case 'liste_membres': return Users;
    case 'pv_reunion': return FileText;
    default: return FileText;
  }
};

const getDocumentTypeLabel = (type: Document['type']) => {
  switch (type) {
    case 'statuts': return 'Statuts';
    case 'reglement': return 'Règlement';
    case 'liste_membres': return 'Liste membres';
    case 'pv_reunion': return 'PV Réunion';
    default: return 'Document';
  }
};

const getDocumentColor = (type: Document['type']) => {
  switch (type) {
    case 'statuts': return 'bg-primary/10 text-primary';
    case 'reglement': return 'bg-accent/20 text-accent';
    case 'liste_membres': return 'bg-blue-100 text-blue-600';
    case 'pv_reunion': return 'bg-yellow-100 text-yellow-600';
    default: return 'bg-muted text-muted-foreground';
  }
};

const DocumentsPage = () => {
  const { isAdmin } = useAuth();
  const [documents] = useState<Document[]>(mockDocuments);

  const handleDownloadPdf = (doc: Document) => {
    const pdf = generateDocumentPdf({
      titre: doc.titre,
      type: getDocumentTypeLabel(doc.type),
      description: doc.description,
      content: doc.content || `Ce document (${doc.titre}) sera bientôt disponible en version complète.`,
      date: formatDate(doc.uploadedAt),
    });
    pdf.save(doc.fileName);
  };

  const statutsDoc = documents.filter(d => d.type === 'statuts');
  const reglementDoc = documents.filter(d => d.type === 'reglement');
  const listeMembresDoc = documents.filter(d => d.type === 'liste_membres');
  const pvReunionDocs = documents.filter(d => d.type === 'pv_reunion');

  const DocumentCard = ({ doc }: { doc: Document }) => {
    const IconComponent = getDocumentIcon(doc.type);
    const colorClass = getDocumentColor(doc.type);
    
    return (
      <Card className="bg-card">
        <CardContent className="p-4">
          <div className="flex items-start gap-4">
            <div className={`h-12 w-12 rounded-xl ${colorClass} flex items-center justify-center flex-shrink-0`}>
              <IconComponent className="h-6 w-6" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-semibold text-foreground">{doc.titre}</h3>
                  {doc.description && (
                    <p className="text-sm text-muted-foreground mt-1">{doc.description}</p>
                  )}
                  <div className="flex items-center gap-2 mt-2">
                    <Badge variant="secondary" className="text-xs">
                      {getDocumentTypeLabel(doc.type)}
                    </Badge>
                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {formatDate(doc.uploadedAt)}
                    </span>
                  </div>
                </div>
                <Button 
                  size="sm" 
                  variant="outline"
                  onClick={() => handleDownloadPdf(doc)}
                  className="flex-shrink-0"
                >
                  <Download className="h-4 w-4 mr-1" />
                  PDF
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="min-h-screen pb-20">
      <div className="bg-primary px-4 pt-6 pb-4">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold text-primary-foreground">Documents</h1>
          {isAdmin && (
            <Button size="sm" variant="secondary">
              <Upload className="h-4 w-4 mr-1" />
              Ajouter
            </Button>
          )}
        </div>
        <p className="text-sm text-primary-foreground/80 mt-1">
          Documents officiels de l'association
        </p>
      </div>

      <div className="px-4 py-4 space-y-6">
        {statutsDoc.length > 0 && (
          <section>
            <SectionHeader title="Statuts" icon={Book} />
            <div className="space-y-2">
              {statutsDoc.map(doc => <DocumentCard key={doc.id} doc={doc} />)}
            </div>
          </section>
        )}

        {reglementDoc.length > 0 && (
          <section>
            <SectionHeader title="Règlement Intérieur" icon={FileCheck} />
            <div className="space-y-2">
              {reglementDoc.map(doc => <DocumentCard key={doc.id} doc={doc} />)}
            </div>
          </section>
        )}

        {listeMembresDoc.length > 0 && (
          <section>
            <SectionHeader title="Liste des Membres" icon={Users} />
            <div className="space-y-2">
              {listeMembresDoc.map(doc => <DocumentCard key={doc.id} doc={doc} />)}
            </div>
          </section>
        )}

        {pvReunionDocs.length > 0 && (
          <section>
            <SectionHeader 
              title="Procès-Verbaux" 
              icon={FileText}
              action={<Badge variant="secondary">{pvReunionDocs.length}</Badge>}
            />
            <div className="space-y-2">
              {pvReunionDocs.map(doc => <DocumentCard key={doc.id} doc={doc} />)}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default DocumentsPage;
