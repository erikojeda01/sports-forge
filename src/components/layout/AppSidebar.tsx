import {
  LayoutDashboard, BarChart3, Settings, ClipboardList, FlaskConical,
  Film, Target, Trophy, Volleyball, Disc3, Crosshair, Circle,
} from 'lucide-react';
import { NavLink } from '@/components/NavLink';
import { useLocation } from 'react-router-dom';
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent,
  SidebarGroupLabel, SidebarMenu, SidebarMenuButton, SidebarMenuItem,
  useSidebar,
} from '@/components/ui/sidebar';

const mainNav = [
  { title: 'Dashboard', url: '/', icon: LayoutDashboard },
];

const sportNav = [
  { title: 'MLB', url: '/mlb', icon: Disc3, season: true, label: 'Active' },
  { title: 'NBA', url: '/nba', icon: Trophy, season: true, label: 'Active' },
  { title: 'NFL', url: '/nfl', icon: Target, season: false, label: 'Aug' },
  { title: 'NHL', url: '/nhl', icon: Crosshair, season: false, label: 'Oct' },
  { title: 'Soccer', url: '/soccer', icon: Volleyball, season: false, label: 'Varies' },
  { title: 'PGA', url: '/pga', icon: Circle, season: true, label: 'Active' },
];

const toolNav = [
  { title: 'Bet Tracker', url: '/tracker', icon: ClipboardList },
  { title: 'Simulation Lab', url: '/simulation', icon: FlaskConical },
  { title: 'Film Room', url: '/film', icon: Film },
  { title: 'Analytics', url: '/analytics', icon: BarChart3 },
  { title: 'Settings', url: '/settings', icon: Settings },
];

function NavGroup({ label, items, showSeason }: { label: string; items: Array<{ title: string; url: string; icon: any; season?: boolean; label?: string }>; showSeason?: boolean }) {
  const { state } = useSidebar();
  const collapsed = state === 'collapsed';
  const location = useLocation();

  return (
    <SidebarGroup>
      {!collapsed && <SidebarGroupLabel className="text-[10px] uppercase tracking-widest text-muted-foreground/60 font-semibold">{label}</SidebarGroupLabel>}
      <SidebarGroupContent>
        <SidebarMenu>
          {items.map((item) => {
            const inSeason = 'season' in item && (item as any).season;
            const seasonLabel = 'label' in item ? (item as any).label : '';
            return (
              <SidebarMenuItem key={item.title}>
                <SidebarMenuButton asChild>
                  <NavLink
                    to={item.url}
                    end={item.url === '/'}
                    className="flex items-center gap-3 px-3 py-2 rounded-md text-sm text-sidebar-foreground hover:bg-sidebar-accent transition-colors"
                    activeClassName="bg-sidebar-accent text-foreground font-medium"
                  >
                    <item.icon className="h-4 w-4 shrink-0" />
                    {!collapsed && (
                      <span className="flex-1 flex items-center justify-between">
                        <span>{item.title}</span>
                        {showSeason && (
                          <span className={`text-[9px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded ${
                            inSeason
                              ? 'bg-positive/15 text-positive'
                              : 'text-muted-foreground/50'
                          }`}>
                            {inSeason && <Circle className="h-1.5 w-1.5 fill-positive inline mr-0.5 -mt-px" />}
                            {seasonLabel}
                          </span>
                        )}
                      </span>
                    )}
                  </NavLink>
                </SidebarMenuButton>
              </SidebarMenuItem>
            );
          })}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}

export function AppSidebar() {
  const { state } = useSidebar();
  const collapsed = state === 'collapsed';

  return (
    <Sidebar collapsible="icon" className="border-r border-sidebar-border">
      <div className="flex items-center h-14 px-4 border-b border-sidebar-border">
        {!collapsed && (
          <div className="flex items-center gap-2">
            <div className="h-7 w-7 rounded bg-primary flex items-center justify-center">
              <span className="text-xs font-bold text-primary-foreground">E</span>
            </div>
            <div>
              <span className="text-sm font-semibold tracking-tight text-foreground">EdgeLab</span>
              <span className="text-[9px] text-muted-foreground block -mt-0.5">Research Terminal</span>
            </div>
          </div>
        )}
        {collapsed && (
          <div className="h-7 w-7 rounded bg-primary flex items-center justify-center mx-auto">
            <span className="text-xs font-bold text-primary-foreground">E</span>
          </div>
        )}
      </div>
      <SidebarContent className="pt-2">
        <NavGroup label="Overview" items={mainNav} />
        <NavGroup label="Sports" items={sportNav} showSeason />
        <NavGroup label="Tools" items={toolNav} />
      </SidebarContent>
      {!collapsed && (
        <div className="p-3 border-t border-sidebar-border">
          <div className="text-[10px] text-muted-foreground/50 text-center">
            MLB Season Active · Mar–Oct
          </div>
        </div>
      )}
    </Sidebar>
  );
}
