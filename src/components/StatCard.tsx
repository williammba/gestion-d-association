import { Card, CardContent } from '@/components/ui/card';
import { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  description?: string;
  trend?: 'up' | 'down' | 'neutral';
  className?: string;
  iconClassName?: string;
}

export const StatCard = ({ 
  title, 
  value, 
  icon: Icon, 
  description, 
  trend,
  className,
  iconClassName 
}: StatCardProps) => {
  return (
    <Card className={cn('overflow-hidden', className)}>
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            <p className="text-2xl font-bold text-foreground mt-1">{value}</p>
            {description && (
              <p className={cn(
                'text-xs mt-1',
                trend === 'up' && 'text-primary',
                trend === 'down' && 'text-accent',
                (!trend || trend === 'neutral') && 'text-muted-foreground'
              )}>
                {description}
              </p>
            )}
          </div>
          <div className={cn(
            'p-2.5 rounded-xl',
            iconClassName || 'bg-primary/10'
          )}>
            <Icon className={cn(
              'h-5 w-5',
              iconClassName ? 'text-white' : 'text-primary'
            )} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
