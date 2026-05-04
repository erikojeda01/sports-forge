import {
  LayoutDashboard, BarChart3, Settings, ClipboardList, FlaskConical,
  Film, Briefcase, Dribbble, Disc3, Swords, Goal,
  Flag, GraduationCap, ChevronDown, ChevronRight, Circle, ShieldHalf,
  LogOut, LogIn, User,
} from 'lucide-react';
import { NavLink } from '@/components/NavLink';
import { useAuth } from '@/hooks/use-auth';
import { useSportsVisibility } from '@/hooks/use-sports-visibility';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import { useLocation } from 'react-router-dom';
import { useState } from 'react';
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
  { title: 'NBA', url: '/nba', icon: Dribbble, season: true, label: 'Active' },
  { title: 'NFL', url: '/nfl', icon: ShieldHalf, season: false, label: 'Aug' },
  { title: 'NHL', url: '/nhl', icon: Swords, season: false, label: 'Oct' },
  { title: 'Soccer', url: '/soccer', icon: Goal, season: false, label: 'Varies' },
  { title: 'PGA', url: '/pga', icon: Flag, season: true, label: 'Active' },
];

const collegeNav = [
  { title: 'NCAAF', url: '/college/football', icon: ShieldHalf, season: false, label: 'Aug' },
  { title: 'NCAAB', url: '/college/basketball', icon: Dribbble, season: false, label: 'Nov' },
  { title: 'College Baseball', url: '/college/baseball', icon: Disc3, season: true, label: 'Active' },
];

const toolNav = [
  { title: 'Bet Tracker', url: '/tracker', icon: ClipboardList },
  { title: 'Portfolio', url: '/portfolio', icon: Briefcase },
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

function CollegeNavGroup({ items }: { items?: typeof collegeNav }) {
  const navItems = items || collegeNav;
  const { state } = useSidebar();
  const collapsed = state === 'collapsed';
  const location = useLocation();
  const isCollegeActive = location.pathname.startsWith('/college');
  const [open, setOpen] = useState(isCollegeActive);

  return (
    <SidebarGroup>
      {!collapsed ? (
        <button
          onClick={() => setOpen(!open)}
          className="flex items-center justify-between w-full px-2 py-1 text-[10px] uppercase tracking-widest text-muted-foreground/60 font-semibold hover:text-muted-foreground transition-colors"
        >
          <span className="flex items-center gap-1.5">
            <GraduationCap className="h-3 w-3" />
            College
          </span>
          {open ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}
        </button>
      ) : (
        <SidebarGroupLabel className="text-[10px] uppercase tracking-widest text-muted-foreground/60 font-semibold">
          <GraduationCap className="h-3.5 w-3.5 mx-auto" />
        </SidebarGroupLabel>
      )}
      {(open || collapsed) && (
        <SidebarGroupContent>
          <SidebarMenu>
            {navItems.map((item) => {
              const inSeason = item.season;
              return (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <NavLink
                      to={item.url}
                      className="flex items-center gap-3 px-3 py-2 rounded-md text-sm text-sidebar-foreground hover:bg-sidebar-accent transition-colors"
                      activeClassName="bg-sidebar-accent text-foreground font-medium"
                    >
                      <item.icon className="h-4 w-4 shrink-0" />
                      {!collapsed && (
                        <span className="flex-1 flex items-center justify-between">
                          <span>{item.title}</span>
                          <span className={`text-[9px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded ${
                            inSeason ? 'bg-positive/15 text-positive' : 'text-muted-foreground/50'
                          }`}>
                            {inSeason && <Circle className="h-1.5 w-1.5 fill-positive inline mr-0.5 -mt-px" />}
                            {item.label}
                          </span>
                        </span>
                      )}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              );
            })}
          </SidebarMenu>
        </SidebarGroupContent>
      )}
    </SidebarGroup>
  );
}

export function AppSidebar() {
  const { state } = useSidebar();
  const collapsed = state === 'collapsed';
  const { user } = useAuth();
  const navigate = useNavigate();
  const { enabledSports } = useSportsVisibility();

  // Filter sport nav items based on user settings
  const visibleSportNav = sportNav.filter(s => enabledSports.some(es => es.path === s.url));
  const visibleCollegeNav = collegeNav.filter(s => enabledSports.some(es => es.path === s.url));

  const handleLogout = async () => {
    await supabase.auth.signOut();
    toast.success('Signed out');
    navigate('/auth');
  };

  return (
    <Sidebar collapsible="icon" className="border-r border-sidebar-border">
      <div className="flex items-center h-14 px-4 border-b border-sidebar-border">
        {!collapsed && (
          <div className="flex items-center gap-2.5">
            <div className="h-7 w-7 rounded bg-primary/10 border border-primary/30 flex items-center justify-center">
              <span className="text-xs font-bold text-primary">S</span>
            </div>
            <div>
              <span className="text-sm font-semibold tracking-tight text-foreground">Silent Edge</span>
              <span className="text-[9px] text-muted-foreground block -mt-0.5">Discipline. Data. Edge.</span>
            </div>
          </div>
        )}
        {collapsed && (
          <div className="h-7 w-7 rounded bg-primary/10 border border-primary/30 flex items-center justify-center mx-auto">
            <span className="text-xs font-bold text-primary">S</span>
          </div>
        )}
      </div>
      <SidebarContent className="pt-2">
        <NavGroup label="Overview" items={mainNav} />
        {visibleSportNav.length > 0 && <NavGroup label="Sports" items={visibleSportNav} showSeason />}
        {visibleCollegeNav.length > 0 && <CollegeNavGroup items={visibleCollegeNav} />}
        <NavGroup label="Tools" items={toolNav} />
      </SidebarContent>

      {/* Auth footer */}
      <div className="p-3 border-t border-sidebar-border space-y-2">
        {user ? (
          <>
            {!collapsed && (
              <div className="flex items-center gap-2 px-2 py-1.5">
                <div className="h-6 w-6 rounded-full bg-primary/15 flex items-center justify-center shrink-0">
                  <User className="h-3 w-3 text-primary" />
                </div>
                <span className="text-[10px] text-muted-foreground truncate">{user.email}</span>
              </div>
            )}
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 w-full px-2 py-1.5 text-[11px] text-muted-foreground hover:text-foreground rounded-md hover:bg-sidebar-accent transition-colors"
            >
              <LogOut className="h-3.5 w-3.5 shrink-0" />
              {!collapsed && <span>Sign out</span>}
            </button>
          </>
        ) : (
          <button
            onClick={() => navigate('/auth')}
            className="flex items-center gap-2 w-full px-2 py-1.5 text-[11px] text-primary font-medium rounded-md hover:bg-sidebar-accent transition-colors"
          >
            <LogIn className="h-3.5 w-3.5 shrink-0" />
            {!collapsed && <span>Sign in</span>}
          </button>
        )}
        {!collapsed && (
          <div className="text-[10px] text-muted-foreground/40 text-center tracking-wide">
            Quiet decisions. Real edge.
          </div>
        )}
      </div>
    </Sidebar>
  );
}
