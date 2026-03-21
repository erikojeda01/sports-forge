import {
  LayoutDashboard, BarChart3, Settings, ClipboardList, FlaskConical,
  Film, Target, Trophy, Volleyball, Disc3, Crosshair,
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
  { title: 'MLB', url: '/mlb', icon: Disc3 },
  { title: 'NBA', url: '/nba', icon: Trophy },
  { title: 'NFL', url: '/nfl', icon: Target },
  { title: 'NHL', url: '/nhl', icon: Crosshair },
  { title: 'Soccer', url: '/soccer', icon: Volleyball },
];

const toolNav = [
  { title: 'Bet Tracker', url: '/tracker', icon: ClipboardList },
  { title: 'Simulation Lab', url: '/simulation', icon: FlaskConical },
  { title: 'Film Room', url: '/film', icon: Film },
  { title: 'Analytics', url: '/analytics', icon: BarChart3 },
  { title: 'Settings', url: '/settings', icon: Settings },
];

function NavGroup({ label, items }: { label: string; items: typeof mainNav }) {
  const { state } = useSidebar();
  const collapsed = state === 'collapsed';
  const location = useLocation();

  return (
    <SidebarGroup>
      {!collapsed && <SidebarGroupLabel className="text-[10px] uppercase tracking-widest text-muted-foreground/60 font-semibold">{label}</SidebarGroupLabel>}
      <SidebarGroupContent>
        <SidebarMenu>
          {items.map((item) => (
            <SidebarMenuItem key={item.title}>
              <SidebarMenuButton asChild>
                <NavLink
                  to={item.url}
                  end={item.url === '/'}
                  className="flex items-center gap-3 px-3 py-2 rounded-md text-sm text-sidebar-foreground hover:bg-sidebar-accent transition-colors"
                  activeClassName="bg-sidebar-accent text-foreground font-medium"
                >
                  <item.icon className="h-4 w-4 shrink-0" />
                  {!collapsed && <span>{item.title}</span>}
                </NavLink>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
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
            <span className="text-sm font-semibold tracking-tight text-foreground">EdgeLab</span>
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
        <NavGroup label="Sports" items={sportNav} />
        <NavGroup label="Tools" items={toolNav} />
      </SidebarContent>
    </Sidebar>
  );
}
