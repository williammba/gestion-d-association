import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Tontine } from '@/types';
import { getMemberById, formatCurrency } from '@/data/mockData';
import { MemberAvatar } from './MemberAvatar';
import { TrendingUp, Users } from 'lucide-react';
import { cn } from '@/lib/utils';

interface TontineCardProps {
  tontine: Tontine;
  className?: string;
  onClick?: () => void;
}

export const TontineCard = ({ tontine, className, onClick }: TontineCardProps) => {
  const prochainBeneficiaire = getMemberById(tontine.prochainBeneficiaire);
  const progressPercent = (tontine.cycleActuel / tontine.totalCycles) * 100;

  return (
    <Card 
      className={cn(
        'overflow-hidden cursor-pointer transition-all hover:shadow-md active:scale-[0.98]',
        className
      )}
      onClick={onClick}
    >
      <div className={cn(
        'h-1.5',
        tontine.type === 'hebdomadaire' ? 'bg-primary' : 'bg-secondary'
      )} />
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div>
            <h3 className="font-semibold text-foreground">{tontine.name}</h3>
            <p className="text-sm text-muted-foreground">
              {tontine.type === 'hebdomadaire' ? 'Hebdomadaire' : 'Présence'}
            </p>
          </div>
          <div className={cn(
            'p-2 rounded-xl',
            tontine.type === 'hebdomadaire' ? 'bg-primary/10' : 'bg-secondary/30'
          )}>
            {tontine.type === 'hebdomadaire' ? (
              <TrendingUp className="h-5 w-5 text-primary" />
            ) : (
              <Users className="h-5 w-5 text-secondary-foreground" />
            )}
          </div>
        </div>

        <div className="space-y-3">
          <div>
            <div className="flex justify-between text-sm mb-1">
              <span className="text-muted-foreground">Progression du cycle</span>
              <span className="font-medium text-foreground">
                {tontine.cycleActuel}/{tontine.totalCycles}
              </span>
            </div>
            <Progress value={progressPercent} className="h-2" />
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-border">
            <div className="text-sm">
              <span className="text-muted-foreground">Cotisation : </span>
              <span className="font-semibold text-foreground">
                {tontine.type === 'hebdomadaire' ? 'Min. ' : ''}{formatCurrency(tontine.montantCotisation)}
              </span>
            </div>
          </div>

          {prochainBeneficiaire && (
            <div className="flex items-center gap-2 pt-2 border-t border-border">
              <span className="text-xs text-muted-foreground">Prochain :</span>
              <MemberAvatar member={prochainBeneficiaire} size="sm" />
              <span className="text-sm font-medium text-foreground">
                {prochainBeneficiaire.firstName} {prochainBeneficiaire.lastName}
              </span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};
