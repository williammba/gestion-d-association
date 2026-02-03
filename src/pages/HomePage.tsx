import { Badge } from '@/components/ui/badge';
import { StatCard } from '@/components/StatCard';
import { SectionHeader } from '@/components/SectionHeader';
import { TontineCard } from '@/components/TontineCard';
import { NouvelleFamilleCard } from '@/components/NouvelleFamilleCard';
import { 
  members, 
  tontines, 
  seances, 
  nouvellesFamille,
  bankAccounts,
  formatCurrency, 
  formatDate 
} from '@/data/mockData';
import { 
  Users, 
  Calendar, 
  Wallet, 
  Heart,
  MapPin,
  TrendingUp,
  Newspaper
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const HomePage = () => {
  const navigate = useNavigate();
  
  const activeMembers = members.filter(m => m.isActive).length;
  const prochaineSeance = seances.find(s => s.status === 'planifiee');
  const totalTontines = tontines.reduce((acc, t) => acc + t.totalCollecte, 0);
  const totalSolidarite = nouvellesFamille
    .filter(n => n.montantSolidarite)
    .reduce((acc, n) => acc + (n.montantSolidarite || 0), 0);

  return (
    <div className="min-h-screen pb-20">
      {/* Hero Banner */}
      <div className="cameroon-banner h-2" />
      <div className="bg-primary px-4 pt-6 pb-8">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-xl font-bold text-primary-foreground">AJBA</h1>
            <p className="text-sm text-primary-foreground/80">
              Association des Jeunes Bansoa de l'Adamaoua
            </p>
          </div>
          <div className="h-14 w-14 rounded-full bg-primary-foreground/20 flex items-center justify-center">
            <span className="text-2xl font-bold text-primary-foreground">A</span>
          </div>
        </div>
        <Badge 
          variant="secondary" 
          className="bg-primary-foreground/20 text-primary-foreground border-0"
        >
          <MapPin className="h-3 w-3 mr-1" />
          Ngaoundéré, Cameroun
        </Badge>
      </div>

      <div className="px-4 -mt-4 space-y-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-2 gap-3">
          <StatCard
            title="Membres actifs"
            value={activeMembers}
            icon={Users}
            description="membres inscrits"
          />
          <StatCard
            title="Prochaine séance"
            value={prochaineSeance ? formatDate(prochaineSeance.date).split(' ').slice(0, 2).join(' ') : '-'}
            icon={Calendar}
            description={prochaineSeance?.heure || ''}
          />
          <StatCard
            title="Tontines en cours"
            value={formatCurrency(totalTontines)}
            icon={Wallet}
            iconClassName="bg-primary"
            trend="up"
          />
          <StatCard
            title="Caisse solidarité"
            value={formatCurrency(totalSolidarite)}
            icon={Heart}
            iconClassName="bg-accent"
          />
        </div>

        {/* Tontines actives */}
        <section>
          <SectionHeader 
            title="Tontines Actives" 
            icon={TrendingUp}
            action={
              <button 
                onClick={() => navigate('/tontines')}
                className="text-sm text-primary font-medium"
              >
                Voir tout
              </button>
            }
          />
          <div className="space-y-3">
            {tontines.filter(t => t.isActive).map(tontine => (
              <TontineCard 
                key={tontine.id} 
                tontine={tontine}
                onClick={() => navigate('/tontines')}
              />
            ))}
          </div>
        </section>

        {/* Nouvelles de famille */}
        <section>
          <SectionHeader 
            title="Nouvelles de Famille" 
            icon={Newspaper}
            action={
              <Badge variant="secondary" className="text-xs">
                {nouvellesFamille.length} événements
              </Badge>
            }
          />
          <div className="space-y-3">
            {nouvellesFamille.slice(0, 3).map(nouvelle => (
              <NouvelleFamilleCard key={nouvelle.id} nouvelle={nouvelle} />
            ))}
          </div>
        </section>

        {/* Résumé bancaire */}
        <section>
          <SectionHeader 
            title="Résumé Bancaire" 
            icon={Wallet}
            action={
              <button 
                onClick={() => navigate('/banques')}
                className="text-sm text-primary font-medium"
              >
                Détails
              </button>
            }
          />
          <div className="grid grid-cols-2 gap-3">
            {bankAccounts.map(account => (
              <div 
                key={account.type}
                className="bg-card rounded-xl p-4 border border-border"
              >
                <p className="text-xs text-muted-foreground mb-1 capitalize">
                  Banque {account.type}
                </p>
                <p className="text-lg font-bold text-foreground">
                  {formatCurrency(account.soldeTotal)}
                </p>
                <p className="text-xs text-primary mt-1">
                  {account.tauxInteret}% d'intérêt
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

export default HomePage;
