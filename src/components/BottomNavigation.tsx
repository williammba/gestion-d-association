import { NavLink, useLocation } from 'react-router-dom';
import { Home, Users, Landmark, Wallet, Calendar, User, Settings } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/contexts/AuthContext';

const getNavItems = (basePath: string) => [
  { path: `${basePath}/`, icon: Home, label: 'Accueil' },
  { path: `${basePath}/membres`, icon: Users, label: 'Membres' },
  { path: `${basePath}/tontines`, icon: Wallet, label: 'Tontines' },
  { path: `${basePath}/banques`, icon: Landmark, label: 'Banques' },
  { path: `${basePath}/seances`, icon: Calendar, label: 'Séances' },
  { path: `${basePath}/profil`, icon: User, label: 'Profil' },
];

export const BottomNavigation = () => {
  const location = useLocation();
  const { isAdmin, currentAssociation } = useAuth();
  
  const basePath = currentAssociation ? `/a/${currentAssociation.identifier}` : '';
  const navItems = getNavItems(basePath);

  const displayItems = isAdmin 
    ? [...navItems.slice(0, -1), { path: `${basePath}/parametres`, icon: Settings, label: 'Paramètres' }, navItems[navItems.length - 1]]
    : navItems;

  return (
    <nav className="bottom-nav z-50 max-w-screen-xl mx-auto">
      <div className="flex items-center justify-around px-0 overflow-x-auto scrollbar-hide">
        {displayItems.map(({ path, icon: Icon, label }) => {
          const isActive = location.pathname === path;
          return (
            <NavLink
              key={path}
              to={path}
              className={cn(
                'bottom-nav-item flex-shrink-0 min-w-[3.2rem]',
                isActive && 'active'
              )}
            >
              <Icon className={cn(
                'h-5 w-5 mb-0.5',
                isActive ? 'text-primary' : 'text-muted-foreground'
              )} />
              <span className={cn(
                'text-[9px] sm:text-xs font-medium truncate max-w-[3.5rem] sm:max-w-none text-center',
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
