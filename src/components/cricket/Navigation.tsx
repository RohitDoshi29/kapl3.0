import { Link, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { useAuth } from '@/contexts/AuthContext';
import {
  Home,
  Shield,
  Trophy,
  GitBranch,
  Users,
  BarChart3,
  User,
  CalendarDays,
} from 'lucide-react';

const desktopNavItems: { path: string; label: string; icon: typeof Home; alternatePaths?: string[] }[] = [
  { path: '/', label: 'Live', icon: Home },
  { path: '/matches', label: 'Matches', icon: CalendarDays, alternatePaths: ['/match'] },
  { path: '/players', label: 'Players', icon: Users },
  { path: '/points', label: 'Points', icon: Trophy },
  { path: '/stats', label: 'Stats', icon: BarChart3 },
  { path: '/bracket', label: 'Bracket', icon: GitBranch },
  { path: '/profile', label: 'Profile', icon: User },
  { path: '/admin', label: 'Admin', icon: Shield },
];

export function Navigation() {
  const location = useLocation();
  const { isAdmin, isScorer } = useAuth();
  const canAccessAdmin = isAdmin || isScorer;

  const currentDesktopItems = desktopNavItems.filter((item) => {
    if (item.path === '/admin') return canAccessAdmin;
    return true;
  });

  // Strictly 5 spacious items on mobile bottom dock (Profile is always accessible in the Header)
  const currentMobileItems: {
    path: string;
    label: string;
    icon: typeof Home;
    alternatePaths?: string[];
  }[] = [
    { path: '/', label: 'Live', icon: Home },
    { path: '/matches', label: 'Matches', icon: CalendarDays, alternatePaths: ['/match'] },
    { path: '/points', label: 'Standings', icon: Trophy, alternatePaths: ['/points', '/bracket', '/stats'] },
    { path: '/players', label: 'Players', icon: Users },
    canAccessAdmin
      ? { path: '/admin', label: 'Admin', icon: Shield }
      : { path: '/profile', label: 'Profile', icon: User },
  ];

  const isNavItemActive = (path: string, alternatePaths?: string[]) => {
    if (location.pathname === path) return true;
    if (path === '/players' && location.pathname.startsWith('/players/')) return true;
    if (
      alternatePaths &&
      alternatePaths.some((p) => location.pathname === p || location.pathname.startsWith(`${p}/`))
    ) {
      return true;
    }
    return false;
  };

  return (
    <>
      {/* Desktop & Tablet Top/Sub Navbar */}
      <nav className="hidden md:block sticky top-0 z-30 bg-card/95 backdrop-blur-md border-b border-border shadow-sm">
        <div className="max-w-6xl mx-auto px-3 sm:px-4">
          <div className="flex items-center justify-center gap-1.5 py-2 overflow-x-auto scrollbar-hide">
            {currentDesktopItems.map(({ path, label, icon: Icon, alternatePaths }) => {
              const isActive = isNavItemActive(path, alternatePaths);

              return (
                <Link
                  key={path}
                  to={path}
                  className={cn(
                    'flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-sm font-semibold transition-colors select-none whitespace-nowrap',
                    isActive
                      ? 'text-primary bg-primary/10 border border-primary/30 font-bold'
                      : 'text-muted-foreground hover:text-foreground hover:bg-muted/60 border border-transparent'
                  )}
                >
                  <Icon className={cn('w-4 h-4', isActive ? 'text-primary' : 'text-muted-foreground')} />
                  <span>{label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Mobile-First Ergonomic Bottom Dock (5 items max) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-card/95 backdrop-blur-xl border-t border-border shadow-2xl px-2 pb-[max(env(safe-area-inset-bottom),0.5rem)] pt-1.5">
        <div className="flex items-center justify-around">
          {currentMobileItems.map(({ path, label, icon: Icon, alternatePaths }) => {
            const isActive = isNavItemActive(path, alternatePaths);

            return (
              <Link
                key={path}
                to={path}
                className={cn(
                  'relative flex flex-col items-center justify-center flex-1 py-1 min-h-[44px] rounded-xl transition-colors min-w-0 select-none touch-manipulation',
                  isActive
                    ? 'text-primary font-bold'
                    : 'text-muted-foreground hover:text-foreground active:text-primary'
                )}
              >
                <div
                  className={cn(
                    'p-1.5 rounded-lg transition-colors',
                    isActive ? 'bg-primary/15 text-primary' : 'text-muted-foreground'
                  )}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <span className="text-[10px] tracking-tight mt-0.5 truncate max-w-full font-medium">
                  {label}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
