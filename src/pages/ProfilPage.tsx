import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle,
  DialogDescription,
  DialogFooter
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { MemberAvatar } from '@/components/MemberAvatar';
import { 
  members, 
  bankTransactions,
  getRoleLabel, 
  formatCurrency, 
  formatDate,
  formatDateShort
} from '@/data/mockData';
import { Member } from '@/types';
import { 
  User, 
  Phone, 
  Mail, 
  Calendar,
  Wallet,
  LogOut,
  Info,
  Lock,
  ArrowDownLeft,
  ArrowUpRight,
  Settings
} from 'lucide-react';
import { cn } from '@/lib/utils';

// Simule un membre connecté
const currentUser = members[0];

const ProfilPage = () => {
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showAboutModal, setShowAboutModal] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(true);
  const [pin, setPin] = useState('');
  const [loginError, setLoginError] = useState('');

  // Transactions personnelles
  const myTransactions = bankTransactions
    .filter(t => t.memberId === currentUser.id)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const handleLogin = () => {
    if (pin === '1234') {
      setIsLoggedIn(true);
      setShowLoginModal(false);
      setPin('');
      setLoginError('');
    } else {
      setLoginError('Code PIN incorrect');
    }
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
  };

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen flex flex-col">
        {/* Header */}
        <div className="bg-primary px-4 pt-6 pb-4">
          <h1 className="text-xl font-bold text-primary-foreground">Connexion</h1>
        </div>

        <div className="flex-1 flex items-center justify-center p-4">
          <Card className="w-full max-w-sm">
            <CardHeader className="text-center">
              <div className="h-20 w-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <span className="text-4xl font-bold text-primary">A</span>
              </div>
              <CardTitle>AJBA Tontine</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Numéro de téléphone</Label>
                <Input 
                  type="tel" 
                  placeholder="+237 6XX XXX XXX"
                  defaultValue={currentUser.phone}
                />
              </div>
              <div className="space-y-2">
                <Label>Code PIN</Label>
                <Input 
                  type="password" 
                  placeholder="••••"
                  maxLength={4}
                  value={pin}
                  onChange={(e) => {
                    setPin(e.target.value);
                    setLoginError('');
                  }}
                />
                {loginError && (
                  <p className="text-xs text-destructive">{loginError}</p>
                )}
              </div>
              <Button className="w-full" onClick={handleLogin}>
                <Lock className="h-4 w-4 mr-2" />
                Se connecter
              </Button>
              <p className="text-xs text-center text-muted-foreground">
                Code PIN par défaut : 1234
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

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
          <MemberAvatar member={currentUser} size="lg" />
          <div>
            <h2 className="text-lg font-semibold text-primary-foreground">
              {currentUser.firstName} {currentUser.lastName}
            </h2>
            <Badge className="bg-primary-foreground/20 text-primary-foreground border-0 mt-1">
              {getRoleLabel(currentUser.role)}
            </Badge>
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
              <span>{currentUser.phone}</span>
            </div>
            {currentUser.email && (
              <div className="flex items-center gap-3 text-sm">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <span>{currentUser.email}</span>
              </div>
            )}
            <div className="flex items-center gap-3 text-sm">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <span>Membre depuis {formatDate(currentUser.dateAdhesion)}</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <Wallet className="h-4 w-4 text-muted-foreground" />
              <span>Position tontine : #{currentUser.positionTontineHebdo}</span>
            </div>
          </CardContent>
        </Card>

        {/* Soldes */}
        <div className="grid grid-cols-2 gap-3">
          <Card className="bg-primary/5 border-primary/20">
            <CardContent className="p-4">
              <p className="text-xs text-muted-foreground mb-1">Banque Scolaire</p>
              <p className="text-xl font-bold text-primary">
                {formatCurrency(currentUser.soldeScolaire)}
              </p>
            </CardContent>
          </Card>
          <Card className="bg-secondary/20 border-secondary/30">
            <CardContent className="p-4">
              <p className="text-xs text-muted-foreground mb-1">Banque Annuelle</p>
              <p className="text-xl font-bold text-secondary-foreground">
                {formatCurrency(currentUser.soldeAnnuelle)}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Historique transactions */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <Wallet className="h-4 w-4 text-primary" />
              Mes transactions récentes
            </CardTitle>
          </CardHeader>
          <CardContent>
            {myTransactions.length > 0 ? (
              <div className="space-y-2">
                {myTransactions.map(transaction => (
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
                <span className="text-2xl font-bold text-primary">A</span>
              </div>
              <h3 className="font-semibold">AJBA</h3>
              <p className="text-sm text-muted-foreground">
                Association des Jeunes Bansoa de l'Adamaoua
              </p>
            </div>

            <div className="text-sm text-muted-foreground space-y-2 text-center">
              <p>Application de gestion de tontine</p>
              <p>Ngaoundéré, Cameroun 🇨🇲</p>
              <p className="text-xs">Version 1.0.0</p>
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
