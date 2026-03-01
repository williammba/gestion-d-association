import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useAssociation } from '@/contexts/AssociationContext';
import { 
  Users, 
  Building2, 
  Plus, 
  Search, 
  ArrowRight,
  Shield,
  Wallet,
  Calendar,
  FileText
} from 'lucide-react';
import { toast } from 'sonner';

const LandingPage = () => {
  const navigate = useNavigate();
  const { findAssociation, setCurrentAssociation } = useAssociation();
  const [identifier, setIdentifier] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState('');

  const handleFindAssociation = async () => {
    if (!identifier.trim() || identifier.trim().length < 8) {
      setSearchError('L\'identifiant doit contenir au moins 8 caractères');
      return;
    }

    setIsSearching(true);
    setSearchError('');
    
    try {
      const association = await findAssociation(identifier.trim());
      if (association) {
        setCurrentAssociation(association);
        navigate(`/a/${association.identifier}`);
      } else {
        setSearchError('Aucune association trouvée avec cet identifiant');
      }
    } catch {
      setSearchError('Erreur lors de la recherche');
    } finally {
      setIsSearching(false);
    }
  };

  const features = [
    { icon: Users, label: 'Gestion des membres', desc: 'Ajout, rôles, profils' },
    { icon: Wallet, label: 'Tontines & Finances', desc: 'Épargnes, emprunts, caisses' },
    { icon: Calendar, label: 'Séances & Présences', desc: 'Réunions, PV, feuilles' },
    { icon: FileText, label: 'Documents PDF', desc: 'Statuts, PV, rapports' },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <div className="bg-primary relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary to-primary/80" />
        <div className="relative px-6 pt-12 pb-16 text-center">
          <div className="h-20 w-20 rounded-2xl bg-primary-foreground/20 flex items-center justify-center mx-auto mb-4 backdrop-blur-sm">
            <Building2 className="h-10 w-10 text-primary-foreground" />
          </div>
          <h1 className="text-3xl font-extrabold text-primary-foreground tracking-tight">
            GESACOM
          </h1>
          <p className="text-primary-foreground/80 text-sm mt-2 max-w-xs mx-auto">
            Gestion d'Association Communautaire
          </p>
          <p className="text-primary-foreground/60 text-xs mt-1">
            Plateforme de gestion pour associations et tontines
          </p>
        </div>
      </div>

      <div className="px-6 -mt-8 space-y-6 pb-12">
        {/* Rejoindre une association */}
        <Card className="shadow-lg">
          <CardContent className="p-5">
            <div className="flex items-center gap-2 mb-4">
              <Search className="h-5 w-5 text-primary" />
              <h2 className="font-semibold text-foreground">Rejoindre une association</h2>
            </div>
            <p className="text-sm text-muted-foreground mb-4">
              Entrez l'identifiant de votre association pour vous connecter
            </p>
            <div className="space-y-3">
              <Input
                placeholder="Ex: GE0123COM"
                value={identifier}
                onChange={(e) => {
                  setIdentifier(e.target.value.toUpperCase());
                  setSearchError('');
                }}
                className="text-center font-mono text-lg tracking-wider uppercase"
                maxLength={20}
              />
              {searchError && (
                <p className="text-xs text-destructive text-center">{searchError}</p>
              )}
              <Button 
                className="w-full" 
                onClick={handleFindAssociation}
                disabled={isSearching || !identifier.trim()}
              >
                {isSearching ? 'Recherche...' : 'Accéder à l\'association'}
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Créer une association */}
        <Card className="border-primary/20">
          <CardContent className="p-5">
            <div className="flex items-center gap-2 mb-3">
              <Plus className="h-5 w-5 text-primary" />
              <h2 className="font-semibold text-foreground">Créer une association</h2>
            </div>
            <p className="text-sm text-muted-foreground mb-4">
              Créez votre association communautaire et commencez à gérer vos membres et finances
            </p>
            <Button 
              variant="outline" 
              className="w-full border-primary text-primary hover:bg-primary/5"
              onClick={() => navigate('/create')}
            >
              <Building2 className="h-4 w-4 mr-2" />
              Nouvelle association
            </Button>
          </CardContent>
        </Card>

        {/* Fonctionnalités */}
        <div>
          <h3 className="text-sm font-semibold text-muted-foreground mb-3 uppercase tracking-wider">
            Fonctionnalités
          </h3>
          <div className="grid grid-cols-2 gap-3">
            {features.map((feature, idx) => {
              const Icon = feature.icon;
              return (
                <Card key={idx} className="bg-card">
                  <CardContent className="p-4">
                    <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center mb-3">
                      <Icon className="h-5 w-5 text-primary" />
                    </div>
                    <p className="text-sm font-medium text-foreground">{feature.label}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{feature.desc}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="text-center pt-4">
          <Badge variant="secondary" className="text-xs">
            <Shield className="h-3 w-3 mr-1" />
            Données sécurisées
          </Badge>
          <p className="text-xs text-muted-foreground mt-3">
            GESACOM © 2026 — Gestion d'Association Communautaire
          </p>
        </div>
      </div>
    </div>
  );
};

export default LandingPage;
