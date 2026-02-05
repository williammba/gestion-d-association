 import { Badge } from '@/components/ui/badge';
 import { Card, CardContent } from '@/components/ui/card';
 import { 
   members, 
   tontines, 
   seances, 
   nouvellesFamille,
   bankAccounts,
   recentTransactions,
   formatCurrency, 
   formatDate,
   getMemberById,
   getRoleLabel
 } from '@/data/mockData';
 import { MemberAvatar } from '@/components/MemberAvatar';
 import { 
   Users, 
   Calendar, 
   Wallet, 
   MapPin,
   TrendingUp,
   Clock,
   FileText,
   List,
   UserCheck,
   ArrowRight,
   ChevronRight,
   Heart,
   Baby,
   Award,
   Landmark,
   FileBox,
   Zap,
   GraduationCap,
   CircleDollarSign,
   MoreHorizontal,
   Home,
   Building2
 } from 'lucide-react';
 import { useNavigate } from 'react-router-dom';
 
 const HomePage = () => {
   const navigate = useNavigate();
   
   const totalMembers = members.length;
   const activeMembers = members.filter(m => m.isActive).length;
   const prochaineSeance = seances.find(s => s.status === 'planifiee');
   
   // Calcul de la caisse totale
   const totalCaisse = bankAccounts.reduce((acc, b) => acc + b.soldeTotal, 0) + 
     tontines.reduce((acc, t) => acc + t.totalCollecte, 0);
   
   const tontineHebdo = tontines.find(t => t.type === 'hebdomadaire');
   const banqueScolaire = bankAccounts.find(b => b.type === 'scolaire');
 
   // Bureau exécutif
   const bureauMembers = members.filter(m => 
     ['president', 'vice-president', 'secretaire', 'tresorier', 'commissaire', 'commissaire-adjoint'].includes(m.role)
   ).slice(0, 6);
 
   // Ordre du jour de la prochaine séance
   const ordreJourItems = [
     { icon: FileText, label: 'Lecture du compte-rendu' },
     { icon: Users, label: 'Tontine de présence' },
     { icon: TrendingUp, label: 'Tontine hebdomadaire' },
     { icon: GraduationCap, label: 'Banque scolaire' },
     { icon: Building2, label: 'Banque annuelle' },
     { icon: Heart, label: 'Nouvelles de famille' },
     { icon: MoreHorizontal, label: 'Divers' },
   ];
 
   // Helper pour icône de transaction
   const getTransactionIcon = (category: string) => {
     if (category.includes('Tontine Hebdo')) return { icon: TrendingUp, color: 'bg-primary/10 text-primary' };
     if (category.includes('Tontine Présence')) return { icon: Users, color: 'bg-yellow-100 text-yellow-700' };
     if (category.includes('Banque Scolaire')) return { icon: GraduationCap, color: 'bg-blue-100 text-blue-600' };
     if (category.includes('Banque')) return { icon: Landmark, color: 'bg-green-100 text-green-600' };
     return { icon: CircleDollarSign, color: 'bg-gray-100 text-gray-600' };
   };
 
   // Helper pour icône nouvelle famille
   const getNouvelleIcon = (type: string) => {
     switch (type) {
       case 'naissance': return { icon: Baby, color: 'text-primary', bgColor: 'bg-primary/10', borderColor: 'border-l-primary' };
       case 'mariage': return { icon: Heart, color: 'text-pink-500', bgColor: 'bg-pink-100', borderColor: 'border-l-pink-500' };
       case 'deces': return { icon: Users, color: 'text-gray-600', bgColor: 'bg-gray-200', borderColor: 'border-l-gray-600' };
       case 'promotion': return { icon: Award, color: 'text-yellow-600', bgColor: 'bg-yellow-100', borderColor: 'border-l-yellow-500' };
       default: return { icon: FileText, color: 'text-muted-foreground', bgColor: 'bg-muted', borderColor: 'border-l-muted-foreground' };
     }
   };
 
   const getDateParts = (dateString: string) => {
     const date = new Date(dateString);
     const day = date.getDate();
     const month = date.toLocaleDateString('fr-FR', { month: 'short' }).toUpperCase().replace('.', '');
     return { day, month };
   };
 
   return (
     <div className="min-h-screen pb-20 bg-background">
       {/* Header with green background */}
       <div className="bg-primary">
         {/* Top bar */}
         <div className="px-4 pt-4 pb-2">
           <h1 className="text-lg font-bold text-primary-foreground">AJBA</h1>
         </div>
         
         {/* Cameroon flag stripe */}
         <div className="cameroon-banner h-3" />
         
         {/* Hero section */}
         <div className="px-4 pt-8 pb-12 text-center">
           <div className="h-20 w-20 rounded-full bg-primary-foreground/20 flex items-center justify-center mx-auto mb-4">
             <Users className="h-10 w-10 text-primary-foreground" />
           </div>
           <h2 className="text-2xl font-bold text-primary-foreground mb-1">AJBA</h2>
           <p className="text-primary-foreground/80 text-sm mb-4">
             Association des Jeunes Bansoa<br />de l'Adamaoua
           </p>
           <Badge 
             className="bg-primary-foreground/20 text-primary-foreground border-0 px-4 py-1.5"
           >
             <MapPin className="h-3 w-3 mr-1" />
             Ngaoundéré, Cameroun
           </Badge>
         </div>
       </div>
 
       {/* Stats Cards */}
       <div className="px-4 -mt-6">
         <div className="grid grid-cols-4 gap-2">
           {/* Membres */}
           <Card className="bg-card shadow-sm">
             <CardContent className="p-3 text-center">
               <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-2">
                 <Users className="h-5 w-5 text-primary" />
               </div>
               <p className="text-xs text-muted-foreground">Membres</p>
               <p className="text-xl font-bold text-primary">{totalMembers}</p>
               <p className="text-[10px] text-muted-foreground">{activeMembers} à jour</p>
             </CardContent>
           </Card>
 
           {/* Caisse Totale */}
           <Card className="bg-card shadow-sm">
             <CardContent className="p-3 text-center">
               <div className="h-10 w-10 rounded-xl bg-yellow-100 flex items-center justify-center mx-auto mb-2">
                 <Wallet className="h-5 w-5 text-yellow-600" />
               </div>
               <p className="text-xs text-muted-foreground">Caisse Totale</p>
               <p className="text-sm font-bold text-yellow-600">{formatCurrency(totalCaisse)}</p>
             </CardContent>
           </Card>
 
           {/* Tontine Hebdo */}
           <Card className="bg-card shadow-sm">
             <CardContent className="p-3 text-center">
               <div className="h-10 w-10 rounded-xl bg-accent/20 flex items-center justify-center mx-auto mb-2">
                 <TrendingUp className="h-5 w-5 text-accent" />
               </div>
               <p className="text-xs text-muted-foreground">Tontine Hebdo</p>
               <p className="text-sm font-bold text-accent">
                 {formatCurrency(tontineHebdo?.montantCotisation || 10000)}
               </p>
               <p className="text-[10px] text-muted-foreground">par semaine</p>
             </CardContent>
           </Card>
 
           {/* Banque Scolaire */}
           <Card className="bg-card shadow-sm">
             <CardContent className="p-3 text-center">
               <div className="h-10 w-10 rounded-xl bg-blue-100 flex items-center justify-center mx-auto mb-2">
                 <GraduationCap className="h-5 w-5 text-blue-600" />
               </div>
               <p className="text-xs text-muted-foreground">Banque Scolaire</p>
               <p className="text-sm font-bold text-blue-600">
                 {formatCurrency(banqueScolaire?.soldeTotal || 0)}
               </p>
             </CardContent>
           </Card>
         </div>
       </div>
 
       <div className="px-4 pt-6 space-y-6">
         {/* Prochaine Séance */}
         {prochaineSeance && (
           <section>
             <div className="flex items-center justify-between mb-3">
               <div className="flex items-center gap-2">
                 <Calendar className="h-5 w-5 text-primary" />
                 <h2 className="text-base font-semibold text-foreground">Prochaine Séance</h2>
               </div>
               <button 
                 onClick={() => navigate('/seances')}
                 className="text-sm text-primary font-medium flex items-center gap-1"
               >
                 Voir tout <ChevronRight className="h-4 w-4" />
               </button>
             </div>
             
             <Card className="bg-card">
               <CardContent className="p-4">
                 <div className="flex gap-4">
                   {/* Date badge */}
                   <div className="flex-shrink-0 bg-primary text-primary-foreground rounded-lg w-14 h-14 flex flex-col items-center justify-center">
                     <span className="text-xl font-bold leading-none">
                       {getDateParts(prochaineSeance.date).day}
                     </span>
                     <span className="text-[10px] uppercase">
                       {getDateParts(prochaineSeance.date).month}
                     </span>
                   </div>
                   
                   <div className="flex-1">
                     <h3 className="font-semibold text-foreground">Réunion Ordinaire</h3>
                     <div className="flex items-center gap-1 text-sm text-muted-foreground mt-1">
                       <Clock className="h-3.5 w-3.5" />
                       <span>{prochaineSeance.heure}</span>
                     </div>
                     <div className="flex items-center gap-1 text-sm text-muted-foreground mt-0.5">
                       <MapPin className="h-3.5 w-3.5" />
                       <span className="truncate">{prochaineSeance.lieu}</span>
                     </div>
                   </div>
                   
                   <ChevronRight className="h-5 w-5 text-muted-foreground flex-shrink-0 self-center" />
                 </div>
               </CardContent>
             </Card>
           </section>
         )}
 
         {/* Ordre du Jour */}
         <section>
           <div className="flex items-center gap-2 mb-3">
             <List className="h-5 w-5 text-primary" />
             <h2 className="text-base font-semibold text-foreground">Ordre du Jour</h2>
           </div>
           
           <Card className="bg-card">
             <CardContent className="p-4">
               <div className="space-y-3">
                 {ordreJourItems.map((item, idx) => {
                   const IconComponent = item.icon;
                   return (
                     <div key={idx} className="flex items-center gap-3">
                       <div className="h-6 w-6 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
                         <span className="text-xs font-bold text-primary-foreground">{idx + 1}</span>
                       </div>
                       <IconComponent className="h-4 w-4 text-muted-foreground" />
                       <span className="text-sm text-foreground">{item.label}</span>
                     </div>
                   );
                 })}
               </div>
             </CardContent>
           </Card>
         </section>
 
         {/* Bureau Exécutif */}
         <section>
           <div className="flex items-center justify-between mb-3">
             <div className="flex items-center gap-2">
               <UserCheck className="h-5 w-5 text-primary" />
               <h2 className="text-base font-semibold text-foreground">Bureau Exécutif</h2>
             </div>
             <button 
               onClick={() => navigate('/membres')}
               className="text-sm text-primary font-medium flex items-center gap-1"
             >
               Tous les membres <ChevronRight className="h-4 w-4" />
             </button>
           </div>
           
           <Card className="bg-card">
             <CardContent className="p-4">
               <div className="grid grid-cols-6 gap-2">
                 {bureauMembers.map(member => (
                   <div key={member.id} className="text-center">
                     <MemberAvatar member={member} size="lg" className="mx-auto mb-1" />
                     <p className="text-[10px] font-medium text-foreground truncate">
                       {member.firstName}
                     </p>
                     <p className="text-[10px] text-muted-foreground truncate">
                       {member.lastName}
                     </p>
                     <Badge 
                       className="text-[8px] px-1 py-0 mt-1"
                       variant={member.role === 'president' ? 'default' : 'secondary'}
                     >
                       {getRoleLabel(member.role)}
                     </Badge>
                   </div>
                 ))}
               </div>
             </CardContent>
           </Card>
         </section>
 
         {/* Transactions Récentes */}
         <section>
           <div className="flex items-center justify-between mb-3">
             <div className="flex items-center gap-2">
               <ArrowRight className="h-5 w-5 text-primary rotate-45" />
               <h2 className="text-base font-semibold text-foreground">Transactions Récentes</h2>
             </div>
             <button 
               onClick={() => navigate('/banques')}
               className="text-sm text-primary font-medium flex items-center gap-1"
             >
               Voir tout <ChevronRight className="h-4 w-4" />
             </button>
           </div>
           
           <Card className="bg-card">
             <CardContent className="p-0">
               {recentTransactions.slice(0, 5).map((tx, idx) => {
                 const member = getMemberById(tx.memberId);
                 const { icon: TxIcon, color } = getTransactionIcon(tx.category);
                 const isNegative = tx.montant < 0;
                 
                 return (
                   <div 
                     key={tx.id} 
                     className={`flex items-center justify-between p-4 ${idx < recentTransactions.length - 1 ? 'border-b border-border' : ''}`}
                   >
                     <div className="flex items-center gap-3">
                       <div className={`h-10 w-10 rounded-full ${color} flex items-center justify-center`}>
                         <TxIcon className="h-5 w-5" />
                       </div>
                       <div>
                         <p className="text-sm font-medium text-foreground">{tx.description}</p>
                         <div className="flex items-center gap-2 mt-0.5">
                           <span className="text-xs text-muted-foreground">
                             {member?.firstName} {member?.lastName}
                           </span>
                           <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                             {tx.category}
                           </Badge>
                         </div>
                       </div>
                     </div>
                     <div className="text-right">
                       <p className={`text-sm font-bold ${isNegative ? 'text-accent' : 'text-primary'}`}>
                         {isNegative ? '' : '+'}{formatCurrency(Math.abs(tx.montant))}
                       </p>
                       <p className="text-[10px] text-muted-foreground">
                         {new Date(tx.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }).replace('.', '')}
                       </p>
                     </div>
                   </div>
                 );
               })}
             </CardContent>
           </Card>
         </section>
 
         {/* Nouvelles de Famille */}
         <section>
           <div className="flex items-center gap-2 mb-3">
             <Heart className="h-5 w-5 text-primary" />
             <h2 className="text-base font-semibold text-foreground">Nouvelles de Famille</h2>
           </div>
           
           <div className="space-y-3">
             {nouvellesFamille.slice(0, 3).map(nouvelle => {
               const member = getMemberById(nouvelle.memberId);
               const { icon: NIcon, color, bgColor, borderColor } = getNouvelleIcon(nouvelle.type);
               
               return (
                 <Card key={nouvelle.id} className={`bg-card border-l-4 ${borderColor}`}>
                   <CardContent className="p-4">
                     <div className="flex items-start gap-3">
                       <div className={`h-10 w-10 rounded-full ${bgColor} flex items-center justify-center flex-shrink-0`}>
                         <NIcon className={`h-5 w-5 ${color}`} />
                       </div>
                       <div className="flex-1">
                         <div className="flex items-center justify-between">
                           <h3 className="font-semibold text-foreground">{nouvelle.titre}</h3>
                         </div>
                         <p className="text-xs text-muted-foreground mb-2">
                           {formatDate(nouvelle.date)}
                         </p>
                         <p className="text-sm text-muted-foreground">
                           {nouvelle.description}
                         </p>
                         <div className="flex items-center justify-between mt-3">
                           <div className="flex items-center gap-2">
                             {member && <MemberAvatar member={member} size="sm" />}
                             <span className="text-xs text-muted-foreground">
                               {member?.firstName} {member?.lastName}
                             </span>
                           </div>
                           {nouvelle.montantSolidarite && (
                             <div className="flex items-center gap-1 text-primary">
                               <Wallet className="h-3.5 w-3.5" />
                               <span className="text-xs font-bold">
                                 {formatCurrency(nouvelle.montantSolidarite)}
                               </span>
                             </div>
                           )}
                         </div>
                       </div>
                     </div>
                   </CardContent>
                 </Card>
               );
             })}
           </div>
         </section>
 
         {/* Actions Rapides */}
         <section>
           <div className="flex items-center gap-2 mb-3">
             <Zap className="h-5 w-5 text-primary" />
             <h2 className="text-base font-semibold text-foreground">Actions Rapides</h2>
           </div>
           
           <div className="grid grid-cols-2 gap-3">
             <Card 
               className="bg-card cursor-pointer hover:shadow-md transition-shadow"
               onClick={() => navigate('/tontines')}
             >
               <CardContent className="p-6 flex flex-col items-center">
                 <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center mb-3">
                   <TrendingUp className="h-6 w-6 text-primary" />
                 </div>
                 <span className="text-sm font-medium text-foreground">Tontines</span>
               </CardContent>
             </Card>
             
             <Card 
               className="bg-card cursor-pointer hover:shadow-md transition-shadow"
               onClick={() => navigate('/banques')}
             >
               <CardContent className="p-6 flex flex-col items-center">
                 <div className="h-12 w-12 rounded-xl bg-yellow-100 flex items-center justify-center mb-3">
                   <Landmark className="h-6 w-6 text-yellow-600" />
                 </div>
                 <span className="text-sm font-medium text-foreground">Banques</span>
               </CardContent>
             </Card>
             
             <Card 
               className="bg-card cursor-pointer hover:shadow-md transition-shadow"
               onClick={() => navigate('/membres')}
             >
               <CardContent className="p-6 flex flex-col items-center">
                 <div className="h-12 w-12 rounded-xl bg-accent/20 flex items-center justify-center mb-3">
                   <Users className="h-6 w-6 text-accent" />
                 </div>
                 <span className="text-sm font-medium text-foreground">Membres</span>
               </CardContent>
             </Card>
             
             <Card 
               className="bg-card cursor-pointer hover:shadow-md transition-shadow"
               onClick={() => navigate('/documents')}
             >
               <CardContent className="p-6 flex flex-col items-center">
                 <div className="h-12 w-12 rounded-xl bg-blue-100 flex items-center justify-center mb-3">
                   <FileBox className="h-6 w-6 text-blue-600" />
                 </div>
                 <span className="text-sm font-medium text-foreground">Documents</span>
               </CardContent>
             </Card>
           </div>
         </section>
 
         {/* Footer */}
         <footer className="mt-8 py-6 bg-muted/50 -mx-4 px-4 text-center">
           <div className="flex items-center justify-center gap-2 mb-2">
             <Users className="h-5 w-5 text-primary" />
             <span className="text-lg font-bold text-primary">AJBA</span>
           </div>
           <p className="text-sm text-muted-foreground">
             Association des Jeunes Bansoa de l'Adamaoua
           </p>
           <p className="text-xs text-muted-foreground mt-1">
             Solidarité • Entraide • Développement
           </p>
           <div className="h-1 w-16 bg-primary mx-auto mt-3 rounded-full" />
           <p className="text-xs text-muted-foreground mt-4">
             © 2026 AJBA - Tous droits réservés
           </p>
         </footer>
       </div>
     </div>
   );
 };
 
 export default HomePage;