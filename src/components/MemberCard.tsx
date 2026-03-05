import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MemberAvatar } from './MemberAvatar';
import { Member } from '@/types';
import { getRoleLabel } from '@/data/mockData';
import { Phone, Mail } from 'lucide-react';
import { cn } from '@/lib/utils';

interface MemberCardProps {
  member: Member;
  onClick?: () => void;
  showDetails?: boolean;
  className?: string;
}

const getRoleBadgeClass = (role: Member['role']): string => {
  switch (role) {
    case 'president':
      return 'bg-primary text-primary-foreground';
    case 'vice-president':
      return 'bg-primary/80 text-primary-foreground';
    case 'tresorier':
      return 'bg-secondary text-secondary-foreground';
    case 'secretaire':
    case 'secretaire-adjoint':
      return 'bg-accent text-accent-foreground';
    case 'commissaire':
    case 'commissaire-adjoint':
      return 'bg-blue-500 text-white';
    case 'senseur':
    case 'vice-senseur':
      return 'bg-orange-500 text-white';
    default:
      return 'bg-muted text-muted-foreground';
  }
};

export const MemberCard = ({ member, onClick, showDetails = false, className }: MemberCardProps) => {
  return (
    <Card 
      className={cn(
        'cursor-pointer transition-all hover:shadow-md active:scale-[0.98]',
        className
      )}
      onClick={onClick}
    >
      <CardContent className="p-4">
        <div className="flex items-center gap-3">
          <MemberAvatar member={member} size="lg" />
          
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-semibold text-foreground truncate">
                {member.firstName} {member.lastName}
              </h3>
              <Badge className={cn('text-xs', getRoleBadgeClass(member.role))}>
                {getRoleLabel(member.role)}
              </Badge>
            </div>
            
            {showDetails && (
              <div className="mt-2 space-y-1">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Phone className="h-3.5 w-3.5" />
                  <span>{member.phone}</span>
                </div>
                {member.email && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Mail className="h-3.5 w-3.5" />
                    <span className="truncate">{member.email}</span>
                  </div>
                )}
              </div>
            )}
            
            {!showDetails && member.status && (
              <p className="text-sm text-muted-foreground mt-0.5">
                {member.status === 'actif' ? 'Actif' : member.status === 'inactif' ? 'Inactif' : member.status === 'demissionnaire' ? 'Démissionnaire' : 'Décédé'}
              </p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
