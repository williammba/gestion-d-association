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
   Plus,
   Upload,
   Calendar
 } from 'lucide-react';
 import { useAuth } from '@/contexts/AuthContext';
 import { formatDate } from '@/data/mockData';
 
 interface Document {
   id: string;
   type: 'statuts' | 'reglement' | 'liste_membres' | 'pv_reunion';
   titre: string;
   description?: string;
   fileName: string;
   uploadedAt: string;
 }
 
 const mockDocuments: Document[] = [
   {
     id: 'd1',
     type: 'statuts',
     titre: 'Statuts de l\'Association AJBA',
     description: 'Document officiel définissant les règles et l\'organisation de l\'association.',
     fileName: 'statuts_ajba_2024.pdf',
     uploadedAt: '2024-01-15',
   },
   {
     id: 'd2',
     type: 'reglement',
     titre: 'Règlement Intérieur',
     description: 'Règles de fonctionnement interne et sanctions applicables.',
     fileName: 'reglement_interieur_ajba.pdf',
     uploadedAt: '2024-01-15',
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
   },
   {
     id: 'd5',
     type: 'pv_reunion',
     titre: 'PV Réunion - Décembre 2025',
     description: 'Procès-verbal de la réunion de fin d\'année.',
     fileName: 'pv_reunion_20_12_2025.pdf',
     uploadedAt: '2025-12-21',
   },
 ];
 
 const getDocumentIcon = (type: Document['type']) => {
   switch (type) {
     case 'statuts':
       return Book;
     case 'reglement':
       return FileCheck;
     case 'liste_membres':
       return Users;
     case 'pv_reunion':
       return FileText;
     default:
       return FileText;
   }
 };
 
 const getDocumentTypeLabel = (type: Document['type']) => {
   switch (type) {
     case 'statuts':
       return 'Statuts';
     case 'reglement':
       return 'Règlement';
     case 'liste_membres':
       return 'Liste membres';
     case 'pv_reunion':
       return 'PV Réunion';
     default:
       return 'Document';
   }
 };
 
 const getDocumentColor = (type: Document['type']) => {
   switch (type) {
     case 'statuts':
       return 'bg-primary/10 text-primary';
     case 'reglement':
       return 'bg-accent/20 text-accent';
     case 'liste_membres':
       return 'bg-blue-100 text-blue-600';
     case 'pv_reunion':
       return 'bg-yellow-100 text-yellow-600';
     default:
       return 'bg-muted text-muted-foreground';
   }
 };
 
 const DocumentsPage = () => {
   const { isAdmin } = useAuth();
   const [documents] = useState<Document[]>(mockDocuments);
 
   const handleDownload = (doc: Document) => {
     // Simuler le téléchargement
     const link = document.createElement('a');
     link.href = '#';
     link.download = doc.fileName;
     // Dans une vraie app, on utiliserait l'URL du fichier stocké
     alert(`Téléchargement de ${doc.fileName} en cours...`);
   };
 
   // Grouper par type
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
                   onClick={() => handleDownload(doc)}
                   className="flex-shrink-0"
                 >
                   <Download className="h-4 w-4 mr-1" />
                   Télécharger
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
       {/* Header */}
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
         {/* Statuts */}
         {statutsDoc.length > 0 && (
           <section>
             <SectionHeader title="Statuts" icon={Book} />
             <div className="space-y-2">
               {statutsDoc.map(doc => (
                 <DocumentCard key={doc.id} doc={doc} />
               ))}
             </div>
           </section>
         )}
 
         {/* Règlement */}
         {reglementDoc.length > 0 && (
           <section>
             <SectionHeader title="Règlement Intérieur" icon={FileCheck} />
             <div className="space-y-2">
               {reglementDoc.map(doc => (
                 <DocumentCard key={doc.id} doc={doc} />
               ))}
             </div>
           </section>
         )}
 
         {/* Liste des membres */}
         {listeMembresDoc.length > 0 && (
           <section>
             <SectionHeader title="Liste des Membres" icon={Users} />
             <div className="space-y-2">
               {listeMembresDoc.map(doc => (
                 <DocumentCard key={doc.id} doc={doc} />
               ))}
             </div>
           </section>
         )}
 
         {/* PV Réunions */}
         {pvReunionDocs.length > 0 && (
           <section>
             <SectionHeader 
               title="Procès-Verbaux" 
               icon={FileText}
               action={<Badge variant="secondary">{pvReunionDocs.length}</Badge>}
             />
             <div className="space-y-2">
               {pvReunionDocs.map(doc => (
                 <DocumentCard key={doc.id} doc={doc} />
               ))}
             </div>
           </section>
         )}
       </div>
     </div>
   );
 };
 
 export default DocumentsPage;