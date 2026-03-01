import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle,
  DialogFooter
} from '@/components/ui/dialog';
import { MemberAvatar } from '@/components/MemberAvatar';
import { useAuth } from '@/contexts/AuthContext';
import { useMemberBankTransactions } from '@/hooks/useTransactions';
import { useMemberLoans } from '@/hooks/useLoans';
import { 
  getRoleLabel, 
  formatCurrency, 
  formatDate,
  formatDateShort
} from '@/data/mockData';
import { 
  User, 
  Phone, 
  Mail, 
  Calendar,
  Wallet,
  LogOut,
  Info,
  ArrowDownLeft,
  ArrowUpRight,
  Settings,
  Heart,
  AlertTriangle,
  CreditCard
} from 'lucide-react';
import { cn } from '@/lib/utils';

const ProfilPage = () => {
  const { currentMember, logout, isAdmin, loginType, currentAssociation } = useAuth();
  const navigate = useNavigate();
  const [showAboutModal, setShowAboutModal] = useState(false);
  
  const { data: myTransactions = [] } = useMemberBankTransactions(currentMember?.id || '');
  const { data: myLoans = [] } = useMemberLoans(currentMember?.id || '');

  if (!currentMember) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">Aucun profil disponible</p>
      </div>
    );
  }

  const activeLoans = myLoans.filter(l => !l.isRembourse);
  const recentTransactions = myTransactions.slice(0, 10);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen pb-20">
      {/* Header avec profil */}
      <div className="bg-primary px-4 pt-6 pb-8">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-xl font-bold text-primary-foreground">Mon Profil</h1>
          <Button 
            variant="ghost" 
            size="icon"
            className="text-primary-foreground hover:bg-primary-foreground/20"
            onClick={() => setShowAboutModal(true)}
          >
            <Settings className="h-5 w-5" />
          </Button>
        </div>
        
        <div className="flex items-center gap-4">
          <MemberAvatar member={currentMember} size="lg" />
          <div>
            <h2 className="text-lg font-semibold text-primary-foreground">
              {currentMember.firstName} {currentMember.lastName}
            </h2>
            <div className="flex items-center gap-2 mt-1">
              <Badge className="bg-primary-foreground/20 text-primary-foreground border-0">
                {getRoleLabel(currentMember.role)}
              </Badge>
              {isAdmin && (
                <Badge className="bg-accent text-accent-foreground border-0">
                  Admin
                </Badge>
              )}
            </div>
            {loginType === 'admin' && (
              <p className="text-xs text-primary-foreground/70 mt-1">
                Connecté en mode administrateur
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="px-4 -mt-4 space-y-4">
        {/* Infos personnelles */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <User className="h-4 w-4 text-primary" />
              Informations personnelles
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center gap-3 text-sm">
              <Phone className="h-4 w-4 text-muted-foreground" />
              <span>{currentMember.phone}</span>
            </div>
            {currentMember.email && (
              <div className="flex items-center gap-3 text-sm">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <span>{currentMember.email}</span>
              </div>
            )}
            <div className="flex items-center gap-3 text-sm">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <span>Membre depuis {formatDate(currentMember.dateAdhesion)}</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <Wallet className="h-4 w-4 text-muted-foreground" />
              <span>Position tontine : #{currentMember.positionTontineHebdo}</span>
            </div>
          </CardContent>
        </Card>

        {/* Soldes bancaires */}
        <div className="grid grid-cols-2 gap-3">
          <Card className="bg-primary/5 border-primary/20">
            <CardContent className="p-4">
              <p className="text-xs text-muted-foreground mb-1">Banque Scolaire</p>
              <p className="text-xl font-bold text-primary">
                {formatCurrency(currentMember.soldeScolaire)}
              </p>
            </CardContent>
          </Card>
          <Card className="bg-secondary/20 border-secondary/30">
            <CardContent className="p-4">
              <p className="text-xs text-muted-foreground mb-1">Banque Annuelle</p>
              <p className="text-xl font-bold text-secondary-foreground">
                {formatCurrency(currentMember.soldeAnnuelle)}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Caisses */}
        <div className="grid grid-cols-2 gap-3">
          <Card className="bg-primary/10 border-primary/20">
            <CardContent className="p-4">
              <p className="text-xs text-muted-foreground mb-1 flex items-center gap-1">
                <Heart className="h-3 w-3" />
                Caisse Secours
              </p>
              <p className="text-lg font-bold text-primary">
                {formatCurrency(currentMember.soldeSecours)}
              </p>
            </CardContent>
          </Card>
          <Card className="bg-accent/10 border-accent/20">
            <CardContent className="p-4">
              <p className="text-xs text-muted-foreground mb-1 flex items-center gap-1">
                <AlertTriangle className="h-3 w-3" />
                Total Sanctions
              </p>
              <p className="text-lg font-bold text-accent">
                {formatCurrency(currentMember.totalSanctions)}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Emprunts en cours */}
        {activeLoans.length > 0 && (
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2">
                <CreditCard className="h-4 w-4 text-accent" />
                Emprunts en cours
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {activeLoans.map(loan => (
                  <div key={loan.id} className="bg-accent/10 rounded-lg p-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="text-sm font-medium">
                          Emprunt {loan.bankType === 'scolaire' ? 'Scolaire' : 'Annuel'}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Emprunté le {formatDateShort(loan.dateEmprunt)}
                        </p>
                        <p className="text-xs text-accent font-medium mt-1">
                          Remboursement le {formatDateShort(loan.dateRemboursement)}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-muted-foreground">À rembourser</p>
                        <p className="text-lg font-bold text-accent">
                          {formatCurrency(loan.montantARembourser)}
                        </p>
                        <p className="text-[10px] text-muted-foreground">
                          (Emprunté: {formatCurrency(loan.montantEmprunte)} + {loan.tauxInteret}%)
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Historique transactions */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <Wallet className="h-4 w-4 text-primary" />
              Mes transactions récentes
            </CardTitle>
          </CardHeader>
          <CardContent>
            {recentTransactions.length > 0 ? (
              <div className="space-y-2">
                {recentTransactions.map(transaction => (
                  <div 
                    key={transaction.id}
                    className="flex items-center justify-between py-2 border-b last:border-0"
                  >
                    <div className="flex items-center gap-2">
                      <div className={cn(
                        'p-1.5 rounded-full',
                        transaction.type === 'depot' ? 'bg-primary/10' : 'bg-accent/10'
                      )}>
                        {transaction.type === 'depot' ? (
                          <ArrowDownLeft className="h-3.5 w-3.5 text-primary" />
                        ) : (
                          <ArrowUpRight className="h-3.5 w-3.5 text-accent" />
                        )}
                      </div>
                      <div>
                        <p className="text-sm font-medium capitalize">
                          Banque {transaction.bankType}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {formatDateShort(transaction.date)}
                          {transaction.description && ` • ${transaction.description}`}
                        </p>
                      </div>
                    </div>
                    <p className={cn(
                      'text-sm font-semibold',
                      transaction.type === 'depot' ? 'text-primary' : 'text-accent'
                    )}>
                      {transaction.type === 'depot' ? '+' : '-'}
                      {formatCurrency(transaction.montant)}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-muted-foreground py-4 text-sm">
                Aucune transaction
              </p>
            )}
          </CardContent>
        </Card>

        {/* Déconnexion */}
        <Button 
          variant="outline" 
          className="w-full text-destructive border-destructive/30 hover:bg-destructive/10"
          onClick={handleLogout}
        >
          <LogOut className="h-4 w-4 mr-2" />
          Se déconnecter
        </Button>
      </div>

      {/* Modal À propos */}
      <Dialog open={showAboutModal} onOpenChange={setShowAboutModal}>
        <DialogContent className="max-w-sm mx-4">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Info className="h-5 w-5 text-primary" />
              À propos
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="text-center">
              <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-3">
                <span className="text-2xl font-bold text-primary">G</span>
              </div>
              <h3 className="font-semibold">{currentAssociation?.name || 'GESACOM'}</h3>
              <p className="text-sm text-muted-foreground">
                {currentAssociation?.description || 'Gestion d\'Association Communautaire'}
              </p>
            </div>

            <div className="text-sm text-muted-foreground space-y-2 text-center">
              <p>Plateforme GESACOM</p>
              {currentAssociation?.location && <p>📍 {currentAssociation.location}</p>}
              <p className="text-xs">Version 2.0.0</p>
            </div>

            <div className="cameroon-banner h-2 rounded-full" />
          </div>

          <DialogFooter>
            <Button onClick={() => setShowAboutModal(false)}>
              Fermer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ProfilPage;
