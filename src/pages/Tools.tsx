import { useNavigate } from 'react-router-dom';
import {
  ClipboardList,
  PieChart,
  FlaskConical,
  Film,
  BarChart3,
  Shield,
} from 'lucide-react';

const tools = [
  { id: 'tracker',    label: 'Bet Tracker',     icon: ClipboardList, path: '/tracker',    description: 'Log & track bets' },
  { id: 'portfolio',  label: 'Portfolio',        icon: PieChart,      path: '/portfolio',  description: 'Bankroll overview' },
  { id: 'simulation', label: 'Simulation Lab',   icon: FlaskConical,  path: '/simulation', description: 'Run Monte Carlo sims' },
  { id: 'film',       label: 'Film Room',        icon: Film,          path: '/film',       description: 'Video & notes' },
  { id: 'analytics',  label: 'Analytics',        icon: BarChart3,     path: '/analytics',  description: 'Performance insights' },
  { id: 'discipline', label: 'Discipline',       icon: Shield,        path: '/discipline', description: 'Habits & scoring' },
];

export default function Tools() {
  const navigate = useNavigate();

  return (
    <div className="max-w-lg mx-auto space-y-5">
      <div>
        <h1 className="text-lg font-bold tracking-tight">Tools</h1>
        <p className="text-xs text-muted-foreground mt-0.5">Your betting toolkit — track, analyze, and improve.</p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {tools.map((tool) => (
          <button
            key={tool.id}
            onClick={() => navigate(tool.path)}
            className="flex flex-col items-center gap-2.5 p-5 bg-card border border-border/60 rounded-xl hover:bg-muted/40 hover:border-primary/30 active:scale-[0.97] transition-all"
          >
            <div className="h-11 w-11 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center">
              <tool.icon className="h-5 w-5 text-primary" />
            </div>
            <div className="text-center">
              <span className="text-sm font-semibold block">{tool.label}</span>
              <span className="text-[10px] text-muted-foreground/60">{tool.description}</span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
