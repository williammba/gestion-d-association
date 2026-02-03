import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import { Member } from '@/types';

interface MemberAvatarProps {
  member: Member;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const sizeClasses = {
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-14 w-14 text-lg',
};

// Couleurs pour les avatars basées sur l'initiale
const getAvatarColor = (name: string): string => {
  const colors = [
    'bg-primary text-primary-foreground',
    'bg-secondary text-secondary-foreground',
    'bg-accent text-accent-foreground',
    'bg-emerald-500 text-white',
    'bg-blue-500 text-white',
    'bg-purple-500 text-white',
    'bg-orange-500 text-white',
    'bg-pink-500 text-white',
  ];
  const index = name.charCodeAt(0) % colors.length;
  return colors[index];
};

const getInitials = (firstName: string, lastName: string): string => {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
};

export const MemberAvatar = ({ member, size = 'md', className }: MemberAvatarProps) => {
  const initials = getInitials(member.firstName, member.lastName);
  const colorClass = getAvatarColor(member.firstName);

  return (
    <Avatar className={cn(sizeClasses[size], className)}>
      <AvatarFallback className={cn(colorClass, 'font-semibold')}>
        {initials}
      </AvatarFallback>
    </Avatar>
  );
};
