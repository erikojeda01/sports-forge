import { useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Crosshair, ClipboardList, BarChart3, Settings } from 'lucide-react';
import { useIsMobile } from '@/hooks/use-mobile';

const tabs = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, path: '/' },
  { id: 'edges', label: 'Edges', icon: Crosshair, path: '/edges' },
  { id: 'bets', label: 'Bets', icon: ClipboardList, path: '/tracker' },
  { id: 'insights', label: 'Insights', icon: BarChart3, path: '/analytics' },
  { id: 'settings', label: 'Settings', icon: Settings, path: '/settings' },
];

/** Maps route paths to tab IDs for active state */
function getActiveTab(pathname: string): string {
  // Edges tab covers all sport pages + dashboard edges view
  if (pathname === '/edges' || pathname.startsWith('/mlb') || pathname.startsWith('/nba') ||
      pathname.startsWith('/nfl') || pathname.startsWith('/nhl') || pathname.startsWith('/soccer') ||
      pathname.startsWith('/pga') || pathname.startsWith('/college')) {
    return 'edges';
  }
  // Bets tab
  if (pathname === '/tracker' || pathname === '/portfolio') return 'bets';
  // Insights tab
  if (pathname === '/analytics' || pathname === '/simulation' || pathname === '/film') return 'insights';
  // Settings
  if (pathname === '/settings') return 'settings';
  // Dashboard (home)
  return 'dashboard';
}

export function MobileBottomNav() {
  const isMobile = useIsMobile();
  const location = useLocation();
  const navigate = useNavigate();

  if (!isMobile) return null;

  const activeTab = getActiveTab(location.pathname);

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-md border-t border-border safe-area-bottom">
      <div className="flex items-center justify-around h-16 px-2">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => navigate(tab.path)}
              className={`flex flex-col items-center justify-center gap-0.5 flex-1 h-full transition-colors ${
                isActive
                  ? 'text-primary'
                  : 'text-muted-foreground/60 active:text-muted-foreground'
              }`}
            >
              <tab.icon className={`h-5 w-5 ${isActive ? 'stroke-[2.5]' : ''}`} />
              <span className={`text-[9px] tracking-wide ${isActive ? 'font-bold' : 'font-medium'}`}>
                {tab.label}
              </span>
              {isActive && (
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-0.5 rounded-full bg-primary" />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
