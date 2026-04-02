import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAssociation } from '@/contexts/AssociationContext';
import { 
  Users, 
  Building2, 
  Search, 
  ArrowRight,
  Shield,
  Wallet,
  Heart,
  TrendingUp,
  CalendarDays,
  DollarSign,
  Edit,
  UserCog
} from 'lucide-react';
import heroBg from '@/assets/hero-bg.png';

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
    { 
      icon: Users, 
      label: 'Gestion des Membres', 
      desc: 'Gestion facile de tous les membres avec un système complet de profils et de statuts (actif, inactif, démissionnaire, décédé).' 
    },
    { 
      icon: DollarSign, 
      label: 'Tontines & Cotisations', 
      desc: 'Suivez les cotisations, gérez les tontines (taux unique ou variable) et assurez une transparence financière totale.' 
    },
    { 
      icon: Heart, 
      label: 'Aides Sociales & Nouvelles de Famille', 
      desc: 'Organisez, gérez et distribuez les aides sociales pour les événements importants (mariages, naissances, etc.).' 
    },
    { 
      icon: Shield, 
      label: 'Fonds de Secours', 
      desc: 'Gérez correctement les fonds d\'urgence pour soutenir les membres en cas de décès, maladie ou urgence.' 
    },
    { 
      icon: TrendingUp, 
      label: 'Emprunts & Remboursements', 
      desc: 'Système complet de gestion des prêts avec suivi des remboursements et calcul des intérêts.' 
    },
    { 
      icon: CalendarDays, 
      label: 'Réunions & Procès-verbaux', 
      desc: 'Planification et gestion des réunions et conservation des historiques complets des procès-verbaux.' 
    },
    { 
      icon: Edit, 
      label: 'Mise à jour du profil', 
      desc: 'Les membres peuvent mettre à jour leurs informations personnelles (téléphone, adresse). Multi-association avec mêmes identifiants.' 
    },
    { 
      icon: UserCog, 
      label: 'Personnalisation', 
      desc: 'Les administrateurs peuvent personnaliser l\'application : logo, couleur primaire et configuration avancée.' 
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section 
        className="relative min-h-[420px] flex items-center justify-center text-center"
        style={{ backgroundImage: `url(${heroBg})`, backgroundSize: 'cover', backgroundPosition: 'center' }}
      >
        <div className="absolute inset-0 bg-foreground/60" />
        <div className="relative z-10 px-6 py-16 max-w-2xl mx-auto">
          <h1 className="text-4xl md:text-5xl font-extrabold text-primary-foreground leading-tight">
            Gestion d'Association{' '}
            <span className="text-secondary">Communautaire</span>
          </h1>
          <p className="text-primary-foreground/80 text-base md:text-lg mt-4 max-w-lg mx-auto">
            Plateforme moderne de gestion communautaire pour renforcer la solidarité et l'entraide au sein de votre communauté
          </p>
        </div>
      </section>

      {/* Rejoindre / Créer Section */}
      <section className="max-w-4xl mx-auto px-6 -mt-10 relative z-20 grid md:grid-cols-2 gap-6">
        <Card className="shadow-lg">
          <CardContent className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <Search className="h-5 w-5 text-primary" />
              <h2 className="font-semibold text-lg text-foreground">Rejoindre une association</h2>
            </div>
            <p className="text-sm text-muted-foreground mb-4">
              Entrez l'identifiant de votre association pour vous connecter. Un membre peut être dans plusieurs associations à la fois.
            </p>
            <div className="space-y-3">
              <Input
                placeholder="Ex: GESACOM01"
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

        <Card className="shadow-lg border-primary/20">
          <CardContent className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <Building2 className="h-5 w-5 text-primary" />
              <h2 className="font-semibold text-lg text-foreground">Créer une association</h2>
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
      </section>

      {/* Fonctionnalités Section */}
      <section className="max-w-4xl mx-auto px-6 py-16">
        <div className="text-center mb-10">
          <h2 className="text-3xl md:text-4xl font-extrabold text-foreground">
            Fonctionnalités <span className="text-primary">Complètes</span>
          </h2>
          <p className="text-muted-foreground mt-3 max-w-md mx-auto">
            Tout ce dont vous avez besoin pour gérer efficacement votre association
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {features.map((feature, idx) => {
            const Icon = feature.icon;
            return (
              <Card key={idx} className="bg-card hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="h-12 w-12 rounded-xl bg-primary flex items-center justify-center mb-4">
                    <Icon className="h-6 w-6 text-primary-foreground" />
                  </div>
                  <h3 className="text-lg font-bold text-foreground mb-2">{feature.label}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{feature.desc}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-primary py-16">
        <div className="max-w-2xl mx-auto text-center px-6">
          <h2 className="text-3xl md:text-4xl font-extrabold text-primary-foreground mb-4">
            Rejoignez Notre Communauté
          </h2>
          <p className="text-primary-foreground/80 mb-8">
            Ensemble, nous sommes plus forts. Commencez dès aujourd'hui à gérer votre association de manière moderne et efficace.
          </p>
          <Button 
            size="lg"
            className="bg-secondary text-secondary-foreground hover:bg-secondary/90 font-semibold px-8"
            onClick={() => navigate('/create')}
          >
            Créer un Compte
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-foreground py-6">
        <p className="text-center text-sm text-primary-foreground/60">
          © 2026 GESACOM — Gestion d'Association Communautaire. Tous droits réservés.
        </p>
      </footer>
    </div>
  );
};

export default LandingPage;
