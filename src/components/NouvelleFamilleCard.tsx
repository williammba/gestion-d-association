import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MemberAvatar } from './MemberAvatar';
import { NouvelleFamille, EventType } from '@/types';
import { getMemberById, formatDate, formatCurrency, getEventTypeLabel } from '@/data/mockData';
import { Baby, Heart, Users, Award, Info } from 'lucide-react';
import { cn } from '@/lib/utils';

interface NouvelleFamilleCardProps {
  nouvelle: NouvelleFamille;
  className?: string;
}

const getEventIcon = (type: EventType) => {
  switch (type) {
    case 'naissance':
      return Baby;
    case 'mariage':
      return Heart;
    case 'deces':
      return Users;
    case 'promotion':
      return Award;
    default:
      return Info;
  }
};

const getEventBadgeClass = (type: EventType): string => {
  switch (type) {
    case 'naissance':
      return 'bg-primary text-primary-foreground';
    case 'mariage':
      return 'bg-accent text-accent-foreground';
    case 'deces':
      return 'bg-gray-600 text-white';
    case 'promotion':
      return 'bg-secondary text-secondary-foreground';
    default:
      return 'bg-muted text-muted-foreground';
  }
};

export const NouvelleFamilleCard = ({ nouvelle, className }: NouvelleFamilleCardProps) => {
  const member = getMemberById(nouvelle.memberId);
  const Icon = getEventIcon(nouvelle.type);

  if (!member) return null;

  return (
    <Card className={cn('overflow-hidden', className)}>
      <CardContent className="p-4">
        <div className="flex gap-3">
          <div className={cn(
            'flex-shrink-0 p-2.5 rounded-xl h-fit',
            nouvelle.type === 'naissance' && 'bg-primary/10',
            nouvelle.type === 'mariage' && 'bg-accent/10',
            nouvelle.type === 'deces' && 'bg-gray-200',
            nouvelle.type === 'promotion' && 'bg-secondary/30',
            nouvelle.type === 'autre' && 'bg-muted'
          )}>
            <Icon className={cn(
              'h-5 w-5',
              nouvelle.type === 'naissance' && 'text-primary',
              nouvelle.type === 'mariage' && 'text-accent',
              nouvelle.type === 'deces' && 'text-gray-600',
              nouvelle.type === 'promotion' && 'text-secondary-foreground',
              nouvelle.type === 'autre' && 'text-muted-foreground'
            )} />
          </div>
          
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <Badge className={cn('text-xs', getEventBadgeClass(nouvelle.type))}>
                {getEventTypeLabel(nouvelle.type)}
              </Badge>
              <span className="text-xs text-muted-foreground">
                {formatDate(nouvelle.date)}
              </span>
            </div>
            
            <h3 className="font-semibold text-foreground text-sm mb-1">
              {nouvelle.titre}
            </h3>
            
            <p className="text-sm text-muted-foreground line-clamp-2">
              {nouvelle.description}
            </p>
            
            <div className="flex items-center justify-between mt-3">
              <div className="flex items-center gap-2">
                <MemberAvatar member={member} size="sm" />
                <span className="text-xs text-muted-foreground">
                  {member.firstName} {member.lastName}
                </span>
              </div>
              
              {nouvelle.montantSolidarite && (
                <span className="text-xs font-medium text-primary">
                  Solidarité : {formatCurrency(nouvelle.montantSolidarite)}
                </span>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
