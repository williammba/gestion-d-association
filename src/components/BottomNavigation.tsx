import { NavLink, useLocation } from 'react-router-dom';
import { Home, Users, Landmark, Wallet, Calendar, User, Settings } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/contexts/AuthContext';

const navItems = [
  { path: '/', icon: Home, label: 'Accueil' },
  { path: '/membres', icon: Users, label: 'Membres' },
  { path: '/tontines', icon: Wallet, label: 'Tontines' },
  { path: '/banques', icon: Landmark, label: 'Banques' },
  { path: '/seances', icon: Calendar, label: 'Séances' },
  { path: '/profil', icon: User, label: 'Profil' },
];

export const BottomNavigation = () => {
  const location = useLocation();
  const { isAdmin } = useAuth();

  // Ajouter Paramètres si admin
  const displayItems = isAdmin 
    ? [...navItems.slice(0, -1), { path: '/parametres', icon: Settings, label: 'Paramètres' }, navItems[navItems.length - 1]]
    : navItems;

  return (
    <nav className="bottom-nav z-50">
      <div className="flex items-center justify-around px-1">
        {displayItems.map(({ path, icon: Icon, label }) => {
          const isActive = location.pathname === path;
          return (
            <NavLink
              key={path}
              to={path}
              className={cn(
                'bottom-nav-item flex-1',
                isActive && 'active'
              )}
            >
              <Icon className={cn(
                'h-5 w-5 mb-0.5',
                isActive ? 'text-primary' : 'text-muted-foreground'
              )} />
              <span className={cn(
                'text-[10px] font-medium',
                isActive ? 'text-primary' : 'text-muted-foreground'
              )}>
                {label}
              </span>
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
};
