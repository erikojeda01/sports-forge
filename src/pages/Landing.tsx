import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Zap, Shield, BarChart3, TrendingUp, Eye, Target, Lock, Check,
  ChevronRight, Star, ArrowRight, AlertTriangle,
  Disc3, Dribbble, ShieldHalf, Swords, Goal, Flag, Clock,
  Activity, Play, ClipboardList,
  DollarSign, Percent, Trophy,
  CircleDot, Search, Bell, Settings, ExternalLink, Sparkles,
  ChevronDown, MousePointer2, LogIn, User, Loader2,
} from 'lucide-react';
import { useCheckout } from '@/hooks/use-checkout';
import type { PlanKey } from '@/config/stripe';

/* ═══════════════════════════════════════════════════
   INTERSECTION OBSERVER HOOK — Scroll Reveals
   ═══════════════════════════════════════════════════ */

function useReveal(threshold = 0.15) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setVisible(true); obs.unobserve(el); } },
      { threshold }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);

  return { ref, visible };
}

/* ═══════════════════════════════════════════════════
   FLOATING PARTICLES BACKGROUND
   ═══════════════════════════════════════════════════ */

function FloatingParticles({ count = 35, colors = ['bg-primary/10', 'bg-emerald-400/8', 'bg-teal-300/6', 'bg-primary/15'] }) {
  // Stable random values via useMemo-like approach (seeded on mount)
  const [particles] = useState(() =>
    Array.from({ length: count }).map((_, i) => ({
      size: Math.random() * 5 + 2,
      left: Math.random() * 100,
      top: Math.random() * 100,
      duration: 6 + Math.random() * 10,
      delay: Math.random() * 6,
      opacity: Math.random() * 0.5 + 0.15,
      color: colors[i % colors.length],
    }))
  );

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {particles.map((p, i) => (
        <div
          key={i}
          className={`absolute rounded-full ${p.color}`}
          style={{
            width: `${p.size}px`,
            height: `${p.size}px`,
            left: `${p.left}%`,
            top: `${p.top}%`,
            animation: `float ${p.duration}s ease-in-out infinite`,
            animationDelay: `${p.delay}s`,
            opacity: p.opacity,
          }}
        />
      ))}
    </div>
  );
}

/* ═══════════════════════════════════════════════════
   AMBIENT BACKGROUND — Full-page color-matched glow
   ═══════════════════════════════════════════════════ */

function AmbientBackground() {
  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
      {/* Primary teal nebula — top center, strong */}
      <div className="absolute top-[-8%] left-[40%] w-[700px] h-[700px] bg-primary/[0.07] rounded-full blur-[120px] animate-glow-strong" />
      {/* Emerald accent — right side, fast pulse */}
      <div className="absolute top-[15%] right-[-5%] w-[500px] h-[500px] bg-emerald-500/[0.06] rounded-full blur-[100px] animate-glow-strong" style={{ animationDelay: '0.8s' }} />
      {/* Teal wash — left mid */}
      <div className="absolute top-[35%] left-[-8%] w-[600px] h-[500px] bg-teal-400/[0.05] rounded-full blur-[130px] animate-glow-pulse" style={{ animationDelay: '1.5s' }} />
      {/* Center star glow — the big one */}
      <div className="absolute top-[50%] left-[50%] -translate-x-1/2 -translate-y-1/2 w-[900px] h-[500px] bg-gradient-to-r from-primary/[0.04] via-emerald-400/[0.06] to-primary/[0.04] rounded-full blur-[150px] animate-glow-strong" style={{ animationDelay: '2s' }} />
      {/* Bottom warm accent */}
      <div className="absolute bottom-[-5%] right-[10%] w-[500px] h-[500px] bg-amber-500/[0.04] rounded-full blur-[140px] animate-glow-pulse" style={{ animationDelay: '3s' }} />
      {/* Bottom-left teal kick */}
      <div className="absolute bottom-[10%] left-[5%] w-[400px] h-[400px] bg-primary/[0.06] rounded-full blur-[110px] animate-glow-strong" style={{ animationDelay: '4s' }} />
      {/* Roaming emerald orb */}
      <div className="absolute top-[70%] right-[30%] w-[350px] h-[350px] bg-emerald-400/[0.05] rounded-full blur-[100px] animate-glow-pulse animate-orbit" style={{ animationDelay: '1s' }} />
    </div>
  );
}

/* ═══════════════════════════════════════════════════
   ANIMATED COUNTER
   ═══════════════════════════════════════════════════ */

function AnimCounter({ end, suffix = '', prefix = '', decimals = 1 }: { end: number; suffix?: string; prefix?: string; decimals?: number }) {
  const [val, setVal] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const started = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !started.current) {
        started.current = true;
        let frame: number;
        const duration = 1600;
        const start = performance.now();
        const tick = (now: number) => {
          const t = Math.min((now - start) / duration, 1);
          const eased = 1 - Math.pow(1 - t, 4);
          setVal(eased * end);
          if (t < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      }
    }, { threshold: 0.5 });
    obs.observe(el);
    return () => obs.disconnect();
  }, [end]);

  const display = val % 1 === 0 ? Math.round(val) : Number(val).toFixed(decimals);
  return <span ref={ref}>{prefix}{display}{suffix}</span>;
}

/* ═══════════════════════════════════════════════════
   LIVE TICKER
   ═══════════════════════════════════════════════════ */

const tickerItems = [
  'NYY ML -125 → 6.8% edge detected',
  'Judge O1.5 TB — Silent Lock activated',
  'GSW -4.5 → 5.2% edge at DraftKings',
  'Ohtani O7.5 K — Tier A alert',
  'Line shift: ATL RL -1.5 +140 → +130',
  'BvP Alert: Soto vs Glasnow .400 AVG',
  'Avalanche ML -135 → 3.9% edge',
  'Timberwolves ML +120 → Tier B play',
];

function LiveTicker() {
  return (
    <div className="relative overflow-hidden border-y border-primary/10 bg-primary/[0.02]">
      <div className="flex items-center">
        <div className="shrink-0 flex items-center gap-2 px-4 py-2.5 bg-primary/10 border-r border-primary/20 z-10">
          <div className="h-2 w-2 rounded-full bg-primary animate-live-blink" />
          <span className="text-[10px] font-bold uppercase tracking-wider text-primary">Live Feed</span>
        </div>
        <div className="flex-1 overflow-hidden">
          <div className="animate-marquee flex items-center gap-8 whitespace-nowrap py-2.5">
            {[...tickerItems, ...tickerItems].map((item, i) => (
              <span key={i} className="text-[11px] text-muted-foreground flex items-center gap-2">
                <Zap className="h-3 w-3 text-primary/60" />
                {item}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════
   MOCK DATA — Full product demo
   ═══════════════════════════════════════════════════ */

const demoEdges = [
  { id: 1, game: 'NYY @ BOS', team: 'Yankees', side: 'ML', odds: -125, edge: 6.8, tier: 'A', conf: 84, sport: 'MLB', lock: true },
  { id: 2, game: 'LAL @ GSW', team: 'Warriors', side: 'Spread -4.5', odds: -110, edge: 5.2, tier: 'A', conf: 78, sport: 'NBA', lock: false },
  { id: 3, game: 'PHI @ DAL', team: 'Eagles', side: 'ML', odds: 145, edge: 4.1, tier: 'B', conf: 72, sport: 'NFL', lock: false },
  { id: 4, game: 'COL @ TBL', team: 'Avalanche', side: 'ML', odds: -135, edge: 3.9, tier: 'B', conf: 69, sport: 'NHL', lock: false },
  { id: 5, game: 'ATL @ NYM', team: 'Braves', side: 'RL -1.5', odds: 130, edge: 7.1, tier: 'A', conf: 81, sport: 'MLB', lock: true },
  { id: 6, game: 'MIL @ CHC', team: 'Brewers', side: 'ML', odds: -140, edge: 3.5, tier: 'B', conf: 68, sport: 'MLB', lock: false },
  { id: 7, game: 'DEN @ MIN', team: 'Wolves', side: 'ML', odds: 120, edge: 4.8, tier: 'B', conf: 73, sport: 'NBA', lock: false },
];

const demoProps = [
  { player: 'Aaron Judge', prop: 'Total Bases', side: 'OVER', line: 1.5, edge: 8.2, conf: 85, book: 'FanDuel', odds: -120, team: 'NYY' },
  { player: 'Shohei Ohtani', prop: 'Strikeouts', side: 'OVER', line: 7.5, edge: 6.4, conf: 79, book: 'DraftKings', odds: -115, team: 'LAD' },
  { player: 'Luka Doncic', prop: 'Points', side: 'OVER', line: 28.5, edge: 5.1, conf: 74, book: 'BetMGM', odds: -110, team: 'DAL' },
  { player: 'Patrick Mahomes', prop: 'Pass Yards', side: 'OVER', line: 275.5, edge: 4.3, conf: 71, book: 'Caesars', odds: -105, team: 'KC' },
  { player: 'Connor McDavid', prop: 'Points', side: 'OVER', line: 1.5, edge: 6.7, conf: 77, book: 'FanDuel', odds: 100, team: 'EDM' },
  { player: 'Mookie Betts', prop: 'Hits', side: 'OVER', line: 1.5, edge: 5.8, conf: 76, book: 'DraftKings', odds: -105, team: 'LAD' },
  { player: 'Jayson Tatum', prop: 'Rebounds', side: 'OVER', line: 8.5, edge: 4.6, conf: 70, book: 'BetMGM', odds: -115, team: 'BOS' },
  { player: 'Gerrit Cole', prop: 'Strikeouts', side: 'OVER', line: 6.5, edge: 5.5, conf: 75, book: 'FanDuel', odds: -120, team: 'NYY' },
];

const demoAlerts = [
  { time: '2m ago', text: 'Tier A Edge: NYY ML -125 → 6.8% edge detected across 4 books', type: 'A' as const },
  { time: '5m ago', text: 'Line Movement: ATL RL -1.5 shifted from +140 to +130 at DraftKings', type: 'move' as const },
  { time: '8m ago', text: 'Silent Lock: Judge O1.5 TB — 85% confidence, BvP advantage vs. Sale', type: 'lock' as const },
  { time: '12m ago', text: 'Tier B Edge: GSW -4.5 → 5.2% edge at DraftKings', type: 'B' as const },
  { time: '15m ago', text: 'New Prop Alert: Ohtani O7.5 K — 6.4% edge, pitcher sequencing favors K rate', type: 'A' as const },
];

const demoBets = [
  { game: 'NYY @ BOS', side: 'NYY ML', odds: -125, amount: '$50', result: 'win' as const, profit: '+$40', date: 'Today' },
  { game: 'LAL @ GSW', side: 'GSW -4.5', odds: -110, amount: '$55', result: 'pending' as const, profit: '—', date: 'Today' },
  { game: 'ATL @ NYM', side: 'ATL RL -1.5', odds: 130, amount: '$40', result: 'pending' as const, profit: '—', date: 'Today' },
  { game: 'HOU @ TEX', side: 'HOU ML', odds: -150, amount: '$75', result: 'win' as const, profit: '+$50', date: 'Yesterday' },
  { game: 'BOS @ MIA', side: 'MIA +6.5', odds: -110, amount: '$55', result: 'loss' as const, profit: '-$55', date: 'Yesterday' },
  { game: 'DEN @ MIN', side: 'MIN ML', odds: 120, amount: '$45', result: 'win' as const, profit: '+$54', date: 'Yesterday' },
];

const demoLineShop = [
  { game: 'NYY @ BOS', market: 'Moneyline NYY', fd: -125, dk: -130, mgm: -120, czr: -128, best: 'BetMGM', bestOdds: -120 },
  { game: 'LAL @ GSW', market: 'Spread GSW -4.5', fd: -110, dk: -108, mgm: -112, czr: -110, best: 'DraftKings', bestOdds: -108 },
  { game: 'ATL @ NYM', market: 'Total O8.5', fd: -105, dk: -110, mgm: -108, czr: -102, best: 'Caesars', bestOdds: -102 },
  { game: 'COL @ TBL', market: 'Moneyline COL', fd: 165, dk: 160, mgm: 170, czr: 155, best: 'BetMGM', bestOdds: 170 },
];

const demoBvP = [
  { batter: 'Aaron Judge', pitcher: 'Chris Sale', pa: 32, avg: '.375', slg: '.750', hr: 4, k_rate: '18.8%', edge: 'Strong' },
  { batter: 'Mookie Betts', pitcher: 'Max Fried', pa: 28, avg: '.321', slg: '.571', hr: 2, k_rate: '14.3%', edge: 'Moderate' },
  { batter: 'Yordan Alvarez', pitcher: 'Gerrit Cole', pa: 18, avg: '.222', slg: '.389', hr: 1, k_rate: '27.8%', edge: 'Avoid' },
  { batter: 'Juan Soto', pitcher: 'Tyler Glasnow', pa: 15, avg: '.400', slg: '.800', hr: 3, k_rate: '13.3%', edge: 'Strong' },
];

const demoChartData = [
  { day: 'Mon', bankroll: 1000, units: 0 },
  { day: 'Tue', bankroll: 1040, units: 0.8 },
  { day: 'Wed', bankroll: 1095, units: 1.9 },
  { day: 'Thu', bankroll: 1060, units: 1.2 },
  { day: 'Fri', bankroll: 1130, units: 2.6 },
  { day: 'Sat', bankroll: 1185, units: 3.7 },
  { day: 'Sun', bankroll: 1240, units: 4.8 },
];

const sportIcons: Record<string, any> = { MLB: Disc3, NBA: Dribbble, NFL: ShieldHalf, NHL: Swords, Soccer: Goal, PGA: Flag };

/* ═══════════════════════════════════════════════════
   PRICING DATA
   ═══════════════════════════════════════════════════ */

const plans = [
  { id: 'weekly', name: 'Weekly', price: 14.99, period: '/week', description: 'Try it commitment-free', badge: null,
    features: ['All sports dashboards & live odds', 'Edge detection alerts (Tier A & B)', 'Bet tracker with auto-grading', 'Bankroll management tools', 'Standard odds refresh rate'] },
  { id: 'monthly', name: 'Monthly', price: 49.99, period: '/month', description: 'Full access — everything unlocked', badge: 'Most Popular',
    features: ['All sports dashboards & live odds', 'Full Edge Scanner + Silent Lock alerts', 'BvP matchup intelligence & lineup data', 'Portfolio tracking & advanced analytics', 'Line shopping across all sportsbooks', 'Session mode with discipline monitoring', 'Faster odds refresh rate'] },
  { id: 'annual', name: 'Annual', price: 349.99, period: '/year', description: '$29.17/mo — save 55%', badge: 'Best Value — Save 55%',
    features: ['Everything in Monthly — all features', 'Priority access to new tools & sports', 'Simulation Lab (coming soon)', 'Film Room (coming soon)', 'Locked-in rate — no price increases'] },
];

/* ═══════════════════════════════════════════════════
   FEATURES / TESTIMONIALS
   ═══════════════════════════════════════════════════ */

const features = [
  { icon: Zap, title: 'Edge Detection Engine', desc: '7-layer 100-point scoring model across 8+ sports. Math, not gut feelings.' },
  { icon: Target, title: 'BvP Matchup Intelligence', desc: 'Batter vs. pitcher analysis, lineup construction, and previous matchup history.' },
  { icon: BarChart3, title: 'Real-Time Odds & Alerts', desc: 'Live odds from every major book. Tier A and B alerts the moment an edge surfaces.' },
  { icon: Shield, title: 'Bankroll & Discipline', desc: 'Session mode, tilt detection, behavioral guardrails, and unit sizing recommendations.' },
  { icon: Eye, title: 'Line Shopping', desc: 'Instant comparison across all sportsbooks. Best line, every bet, one screen.' },
  { icon: TrendingUp, title: 'Analytics That Matter', desc: 'Win rate, ROI, CLV tracking, tier breakdowns — computed from your real data.' },
];

const testimonials = [
  { text: "I was spending $200/month on three different cappers. Now I find better edges myself in minutes.", initials: 'JM', name: 'James M.', role: 'Sports Bettor' },
  { text: "The BvP matchup data alone paid for the subscription in my first week. This is the real deal.", initials: 'AC', name: 'Anthony C.', role: 'MLB Bettor' },
  { text: "Finally a tool that treats sports betting like investing, not gambling. The discipline features changed my game.", initials: 'RW', name: 'Ryan W.', role: 'Multi-Sport Bettor' },
  { text: "Line shopping across every book on one screen saves me so much time. I'm catching edges I used to miss.", initials: 'TS', name: 'Tyler S.', role: 'NBA Bettor' },
];

/* ═══════════════════════════════════════════════════
   DEMO SECTION WRAPPER
   ═══════════════════════════════════════════════════ */

function DemoSection({ title, icon: Icon, children, badge }: { title: string; icon: any; children: React.ReactNode; badge?: string }) {
  return (
    <div className="rounded-xl border border-border/60 bg-card/50 overflow-hidden backdrop-blur-sm">
      <div className="flex items-center justify-between px-5 py-3 border-b border-border/40 bg-muted/20">
        <div className="flex items-center gap-2">
          <Icon className="h-4 w-4 text-primary" />
          <span className="text-sm font-semibold">{title}</span>
        </div>
        {badge && (
          <span className="text-[9px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20">{badge}</span>
        )}
      </div>
      <div className="p-5">{children}</div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════
   MAIN LANDING PAGE
   ═══════════════════════════════════════════════════ */

export default function Landing() {
  const navigate = useNavigate();
  const { checkout, loading: checkoutLoading, loadingPlan } = useCheckout();
  const [demoTab, setDemoTab] = useState<'dashboard' | 'props' | 'tracker' | 'analytics' | 'lineshop' | 'bvp'>('dashboard');

  // Scroll-reveal refs
  const statsReveal = useReveal(0.2);
  const demoReveal = useReveal(0.1);
  const featuresReveal = useReveal(0.15);
  const comparisonReveal = useReveal(0.15);
  const testimonialReveal = useReveal(0.15);
  const bottomPricingReveal = useReveal(0.1);

  const scrollToPricing = () => document.getElementById('pricing-section')?.scrollIntoView({ behavior: 'smooth' });
  const scrollToDemo = () => document.getElementById('full-demo')?.scrollIntoView({ behavior: 'smooth' });

  // Animated typing effect for hero subtitle
  const [heroVisible, setHeroVisible] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setHeroVisible(true), 200);
    return () => clearTimeout(t);
  }, []);

  // Sticky nav scroll effect
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden relative">

      {/* Ambient full-page background effects */}
      <AmbientBackground />

      {/* ═══════════════════════════════════════════
          STICKY TOP NAV
          ═══════════════════════════════════════════ */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled
          ? 'py-3 glass-strong shadow-xl shadow-black/20'
          : 'py-4 sm:py-5 bg-transparent'
      }`}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="h-7 w-7 sm:h-8 sm:w-8 rounded-lg bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/30 flex items-center justify-center shrink-0">
              <span className="text-xs sm:text-sm font-black text-primary">S</span>
            </div>
            <span className="hidden sm:inline text-sm font-bold tracking-tight">Silent Edge</span>
          </div>
          <div className="flex items-center gap-1 sm:gap-2">
            <button onClick={scrollToPricing} className="hidden md:inline-flex text-[11px] text-muted-foreground hover:text-foreground transition-colors font-medium">
              Pricing
            </button>
            <button onClick={scrollToDemo} className="hidden md:inline-flex text-[11px] text-muted-foreground hover:text-foreground transition-colors font-medium">
              Features
            </button>
            <button
              onClick={() => navigate('/auth')}
              className="flex items-center justify-center h-10 w-10 sm:h-auto sm:w-auto sm:gap-1.5 px-0 sm:px-3 py-2 text-[11px] font-semibold rounded-lg border border-border/60 text-muted-foreground hover:text-foreground hover:border-primary/30 transition-all glass"
            >
              <LogIn className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Log In</span>
            </button>
            <button
              onClick={scrollToPricing}
              className="flex items-center justify-center h-10 px-3 sm:px-4 py-2 text-[11px] font-bold rounded-lg bg-gradient-to-r from-primary to-emerald-500 text-white hover:shadow-lg hover:shadow-primary/20 transition-all"
            >
              <span className="hidden sm:inline">Subscribe</span>
              <span className="sm:hidden">Join</span>
            </button>
          </div>
        </div>
      </nav>

      {/* ═══════════════════════════════════════════
          HERO SECTION
          ═══════════════════════════════════════════ */}
      <section className="relative overflow-hidden">
        {/* Animated gradient orbs — bright & alive */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-[-15%] left-1/2 -translate-x-1/2 w-[1000px] h-[700px] bg-gradient-to-br from-primary/15 via-emerald-500/10 to-teal-400/8 rounded-full blur-[100px] animate-glow-strong" />
          <div className="absolute top-[5%] right-[0%] w-[500px] h-[500px] bg-emerald-400/10 rounded-full blur-[80px] animate-glow-strong" style={{ animationDelay: '0.5s' }} />
          <div className="absolute top-[25%] left-[2%] w-[400px] h-[400px] bg-teal-400/8 rounded-full blur-[70px] animate-glow-strong" style={{ animationDelay: '1.2s' }} />
          <div className="absolute top-[40%] left-[45%] w-[300px] h-[300px] bg-primary/8 rounded-full blur-[90px] animate-glow-pulse" style={{ animationDelay: '2s' }} />
        </div>

        {/* Dot grid background */}
        <div className="absolute inset-0 dot-grid opacity-40 pointer-events-none" />

        {/* Floating particles */}
        <FloatingParticles />

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 pt-20 sm:pt-32 pb-8 text-center">
          {/* Logo — fade in (centered hero version, not nav) */}
          <div className={`inline-flex items-center gap-2 sm:gap-3 mb-8 sm:mb-10 transition-all duration-1000 ${heroVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
            <div className="h-10 w-10 sm:h-12 sm:w-12 rounded-xl bg-gradient-to-br from-primary/25 to-emerald-500/10 border border-primary/30 flex items-center justify-center shadow-lg shadow-primary/15">
              <span className="text-lg sm:text-2xl font-black text-primary">S</span>
            </div>
            <div className="text-left">
              <div className="text-base sm:text-xl font-bold tracking-tight">Silent Edge</div>
              <div className="text-[8px] sm:text-[9px] text-muted-foreground uppercase tracking-[0.25em]">Discipline. Data. Edge.</div>
            </div>
          </div>

          {/* Headline — staggered entrance */}
          <h1 className={`text-2xl sm:text-4xl md:text-6xl lg:text-7xl font-black tracking-tight leading-[1.1] mb-4 sm:mb-6 transition-all duration-1000 delay-200 ${heroVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}>
            Stop Paying for{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-emerald-400 to-primary/40 animate-gradient-shift">
              Someone Else's Picks.
            </span>
          </h1>

          <div className={`max-w-2xl mx-auto space-y-1.5 sm:space-y-2 mb-8 sm:mb-12 transition-all duration-1000 delay-500 ${heroVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}>
            <p className="text-sm sm:text-base md:text-lg text-muted-foreground">Silent Edge gives you the tools sharp bettors actually use.</p>
            <p className="text-sm sm:text-base md:text-lg text-muted-foreground">Real-time edge detection. Matchup intelligence. Discipline systems.</p>
            <p className="text-sm sm:text-base md:text-lg text-foreground font-semibold">Your edge. Your plays. Your bankroll.</p>
          </div>

          {/* CTA buttons */}
          <div className={`flex flex-col gap-3 w-full sm:flex-row sm:items-center sm:justify-center sm:gap-4 mb-6 transition-all duration-1000 delay-700 ${heroVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}>
            <button onClick={scrollToPricing} className="group relative w-full sm:w-auto px-6 sm:px-8 py-3 text-xs sm:text-sm font-bold rounded-lg sm:rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 transition-all shadow-lg sm:shadow-xl shadow-primary/25 hover:shadow-primary/40 hover:scale-[1.02]">
              <span className="relative z-10 flex items-center justify-center gap-2">
                Get Started
                <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4 group-hover:translate-x-0.5 transition-transform" />
              </span>
            </button>
            <button onClick={scrollToDemo} className="group w-full sm:w-auto px-6 sm:px-8 py-3 text-xs sm:text-sm font-medium rounded-lg sm:rounded-xl border border-border/80 text-muted-foreground hover:text-foreground hover:border-primary/30 transition-all glass">
              <span className="flex items-center justify-center gap-2">
                <Play className="h-3.5 w-3.5 sm:h-4 sm:w-4 group-hover:text-primary transition-colors" />
                See the Product
              </span>
            </button>
          </div>

          <p className={`text-[11px] text-muted-foreground/60 transition-all duration-1000 delay-900 ${heroVisible ? 'opacity-100' : 'opacity-0'}`}>
            No commitment. Cancel anytime.
          </p>
        </div>

        {/* Scroll indicator */}
        <div className={`flex justify-center pb-8 transition-all duration-1000 delay-[1200ms] ${heroVisible ? 'opacity-100' : 'opacity-0'}`}>
          <button onClick={scrollToDemo} className="flex flex-col items-center gap-1.5 text-muted-foreground/40 hover:text-primary/60 transition-colors">
            <MousePointer2 className="h-4 w-4" />
            <ChevronDown className="h-4 w-4 animate-bounce" />
          </button>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          LIVE TICKER
          ═══════════════════════════════════════════ */}
      <LiveTicker />

      {/* ═══════════════════════════════════════════
          HERO PRICING CARDS
          ═══════════════════════════════════════════ */}
      <section className="relative max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <div className="text-center mb-8 sm:mb-10">
          <span className="inline-block text-[9px] sm:text-[10px] font-bold uppercase tracking-widest text-primary/80 mb-2 sm:mb-3">Choose Your Plan</span>
          <h2 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-black tracking-tight">Simple pricing. Serious edge.</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
          {plans.map((plan, idx) => {
            const isPopular = plan.badge === 'Most Popular';
            const isBestValue = plan.badge === 'Best Value';
            return (
              <div
                key={plan.id}
                className={`relative rounded-2xl border-2 p-5 sm:p-7 transition-all duration-500 card-glow ${
                  isPopular
                    ? 'border-primary bg-primary/[0.03] shadow-2xl shadow-primary/20 md:scale-[1.03] z-10'
                    : isBestValue
                    ? 'border-emerald-500/40 bg-emerald-500/[0.02] shadow-xl'
                    : 'border-border/60 bg-card/60 glass hover:border-muted-foreground/30 shadow-xl shadow-black/10'
                }`}
                style={{ animationDelay: `${idx * 150}ms` }}
              >
                {plan.badge && (
                  <div className={`absolute -top-3.5 left-1/2 -translate-x-1/2 z-20 px-5 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider shadow-lg ${
                    isPopular ? 'bg-gradient-to-r from-primary to-emerald-500 text-white' : 'bg-gradient-to-r from-emerald-500 to-green-600 text-white'
                  }`}>
                    {plan.badge}
                  </div>
                )}
                <div className="relative z-10">
                  <div className="text-center mb-5 sm:mb-6">
                    <h3 className="text-xs sm:text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-3 sm:mb-4">{plan.name}</h3>
                    <div className="flex items-baseline justify-center gap-1">
                      <span className="text-3xl sm:text-4xl md:text-5xl font-black tabular-nums">${plan.price.toFixed(2)}</span>
                      <span className="text-xs sm:text-sm text-muted-foreground">{plan.period}</span>
                    </div>
                    <p className="text-[10px] sm:text-[11px] text-muted-foreground mt-2">{plan.description}</p>
                  </div>
                  <div className="space-y-2 sm:space-y-2.5 mb-5 sm:mb-7">
                    {plan.features.map((f, i) => (
                      <div key={i} className="flex items-start gap-2">
                        <div className={`h-4 w-4 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${isPopular ? 'bg-primary/15' : isBestValue ? 'bg-emerald-500/15' : 'bg-muted'}`}>
                          <Check className={`h-2.5 w-2.5 ${isPopular ? 'text-primary' : isBestValue ? 'text-emerald-500' : 'text-muted-foreground'}`} />
                        </div>
                        <span className="text-[11px] sm:text-[12px] text-muted-foreground leading-relaxed">{f}</span>
                      </div>
                    ))}
                  </div>
                  <button
                    onClick={() => checkout(plan.id as PlanKey)}
                    disabled={checkoutLoading}
                    className={`w-full py-2.5 sm:py-3 text-xs sm:text-sm font-bold rounded-lg sm:rounded-xl transition-all duration-300 disabled:opacity-60 disabled:cursor-not-allowed ${
                    isPopular
                      ? 'bg-gradient-to-r from-primary to-emerald-500 text-white hover:shadow-lg hover:shadow-primary/25 hover:scale-[1.01]'
                      : isBestValue
                      ? 'bg-gradient-to-r from-emerald-500 to-green-600 text-white hover:shadow-lg hover:shadow-emerald-500/25 hover:scale-[1.01]'
                      : 'bg-secondary text-secondary-foreground hover:bg-muted border border-border/50'
                  }`}>
                    {loadingPlan === plan.id ? (
                      <span className="flex items-center justify-center gap-2"><Loader2 className="h-3.5 w-3.5 sm:h-4 sm:w-4 animate-spin" /> Processing...</span>
                    ) : 'Subscribe'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
        <p className="text-center text-[10px] sm:text-[11px] text-muted-foreground/60 mt-4 sm:mt-5">Subscriptions auto-renew until canceled. Cancel anytime from your account settings.</p>
      </section>

      {/* ═══════════════════════════════════════════
          LIVE STATS BAR — Scroll-triggered counters
          ═══════════════════════════════════════════ */}
      <div ref={statsReveal.ref} className={`border-y border-border/30 bg-gradient-to-r from-muted/20 via-primary/[0.03] to-muted/20 transition-all duration-700 ${statsReveal.visible ? 'opacity-100' : 'opacity-0'}`}>
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-7 grid grid-cols-2 md:grid-cols-5 gap-4 sm:gap-6 text-center">
          {[
            { label: "Today's Edges", value: 14, suffix: '', color: 'text-foreground' },
            { label: 'Tier A Plays', value: 5, suffix: '', color: 'text-primary' },
            { label: 'Tier B Plays', value: 9, suffix: '', color: 'text-amber-400' },
            { label: 'Avg Edge %', value: 5.4, suffix: '%', color: 'text-emerald-400' },
            { label: 'Hit Rate', value: 62.3, suffix: '%', color: 'text-foreground' },
          ].map((s, i) => (
            <div key={i} className="group">
              <div className={`text-xl sm:text-2xl md:text-3xl font-black tabular-nums ${s.color} transition-transform group-hover:scale-110`}>
                {statsReveal.visible && <AnimCounter end={s.value} suffix={s.suffix} />}
              </div>
              <div className="text-[9px] sm:text-[10px] text-muted-foreground/60 uppercase tracking-wider mt-1">{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ═══════════════════════════════════════════
          FULL PRODUCT DEMO — Scroll-triggered
          ═══════════════════════════════════════════ */}
      <section id="full-demo" ref={demoReveal.ref} className={`max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-20 transition-all duration-1000 ${demoReveal.visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
        <div className="text-center mb-8 sm:mb-12">
          <div className="inline-flex items-center gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full glass border-primary/20 text-primary text-[9px] sm:text-[10px] font-bold uppercase tracking-widest mb-4 sm:mb-5">
            <Sparkles className="h-3 w-3 sm:h-3.5 sm:w-3.5" /> Full Product Tour
          </div>
          <h2 className="text-lg sm:text-2xl md:text-3xl lg:text-4xl font-black tracking-tight mb-2 sm:mb-3">Everything You Get Inside Silent Edge</h2>
          <p className="text-xs sm:text-sm text-muted-foreground max-w-xl mx-auto px-2">This is the real product. Explore every feature below — dashboard, props, tracker, analytics, line shopping, and matchup intelligence.</p>
        </div>

        {/* Demo navigation tabs */}
        <div className="flex flex-wrap gap-1 sm:gap-1.5 mb-6 sm:mb-8 p-1 sm:p-1.5 glass rounded-lg sm:rounded-xl overflow-x-auto">
          {([
            { key: 'dashboard' as const, label: 'Edge Scanner', icon: Zap },
            { key: 'props' as const, label: 'Player Props', icon: Target },
            { key: 'bvp' as const, label: 'BvP Intelligence', icon: CircleDot },
            { key: 'lineshop' as const, label: 'Line Shopping', icon: Search },
            { key: 'tracker' as const, label: 'Bet Tracker', icon: ClipboardList },
            { key: 'analytics' as const, label: 'Analytics', icon: BarChart3 },
          ]).map(tab => (
            <button
              key={tab.key}
              onClick={() => setDemoTab(tab.key)}
              className={`flex items-center justify-center gap-1 px-2.5 sm:px-4 py-2 sm:py-3 text-[9px] sm:text-[10px] md:text-[11px] font-semibold rounded-md sm:rounded-lg transition-all duration-300 whitespace-nowrap ${
                demoTab === tab.key
                  ? 'bg-primary/10 text-primary shadow-sm border border-primary/20'
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted/30'
              }`}
            >
              <tab.icon className="h-3 w-3 sm:h-3.5 sm:w-3.5 shrink-0" />
              <span className="hidden sm:inline">{tab.label}</span>
              <span className="sm:hidden">{tab.label.split(' ')[0]}</span>
            </button>
          ))}
        </div>

        {/* Demo app container */}
        <div className="rounded-lg sm:rounded-2xl border-2 border-border/50 bg-background/80 overflow-hidden shadow-lg sm:shadow-2xl shadow-black/30 backdrop-blur-sm">
          {/* Fake app header */}
          <div className="flex items-center justify-between px-3 sm:px-5 py-2.5 sm:py-3.5 border-b border-border/40 bg-card/60 backdrop-blur-sm gap-2 sm:gap-0">
            <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0">
              <div className="h-6 w-6 sm:h-7 sm:w-7 rounded-lg bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/30 flex items-center justify-center shrink-0">
                <span className="text-[8px] sm:text-[10px] font-black text-primary">S</span>
              </div>
              <span className="text-xs sm:text-sm font-bold hidden sm:inline">Silent Edge</span>
              <span className="text-[8px] text-muted-foreground/30 hidden sm:inline">|</span>
              <span className="text-[8px] sm:text-[10px] text-muted-foreground whitespace-nowrap">{new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</span>
            </div>
            <div className="flex items-center gap-2 sm:gap-4">
              <div className="flex items-center gap-1 text-[8px] sm:text-[10px] text-emerald-400">
                <div className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-live-blink" />
                <span className="hidden sm:inline">Live</span>
              </div>
              <div className="flex items-center gap-0.5 sm:gap-1 text-[8px] sm:text-[10px] text-muted-foreground"><Bell className="h-2.5 w-2.5 sm:h-3 sm:w-3" /> <span>4</span></div>
              <div className="flex items-center gap-0.5 sm:gap-1 text-[8px] sm:text-[10px] text-muted-foreground"><Settings className="h-2.5 w-2.5 sm:h-3 sm:w-3" /></div>
            </div>
          </div>

          <div className="p-3 sm:p-5 min-h-[400px] sm:min-h-[520px] overflow-x-hidden">

            {/* ── EDGE SCANNER TAB ── */}
            {demoTab === 'dashboard' && (
              <div className="space-y-3 sm:space-y-5 animate-fade-up" style={{ animationDuration: '0.5s', animationFillMode: 'forwards' }}>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
                  {[
                    { label: 'Active Edges', val: '14', icon: Zap, color: 'text-primary', bg: 'from-primary/10 to-primary/5' },
                    { label: 'Tier A Plays', val: '5', icon: Trophy, color: 'text-primary', bg: 'from-primary/10 to-transparent' },
                    { label: 'Avg Edge', val: '5.4%', icon: TrendingUp, color: 'text-emerald-400', bg: 'from-emerald-500/10 to-transparent' },
                    { label: 'Sports Live', val: '6', icon: Activity, color: 'text-foreground', bg: 'from-muted/30 to-transparent' },
                  ].map((s, i) => (
                    <div key={i} className={`bg-gradient-to-br ${s.bg} border border-border/50 rounded-lg sm:rounded-xl p-2.5 sm:p-4`}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[8px] sm:text-[10px] text-muted-foreground uppercase tracking-wider">{s.label}</span>
                        <s.icon className={`h-3 w-3 sm:h-3.5 sm:w-3.5 ${s.color}`} />
                      </div>
                      <span className="text-lg sm:text-2xl font-black tabular-nums">{s.val}</span>
                    </div>
                  ))}
                </div>

                <DemoSection title="Live Alert Feed" icon={Bell} badge="Real-time">
                  <div className="space-y-2">
                    {demoAlerts.map((a, i) => (
                      <div key={i} className={`flex items-start gap-3 p-3 rounded-lg border transition-all hover:scale-[1.005] ${
                        a.type === 'A' ? 'border-primary/20 bg-primary/5' :
                        a.type === 'lock' ? 'border-amber-500/20 bg-amber-500/5' :
                        a.type === 'move' ? 'border-blue-500/20 bg-blue-500/5' :
                        'border-border bg-card'
                      }`}>
                        <div className={`h-7 w-7 rounded-lg flex items-center justify-center shrink-0 ${
                          a.type === 'A' ? 'bg-primary/15' : a.type === 'lock' ? 'bg-amber-500/15' : a.type === 'move' ? 'bg-blue-500/15' : 'bg-muted'
                        }`}>
                          {a.type === 'A' && <Zap className="h-3.5 w-3.5 text-primary" />}
                          {a.type === 'B' && <Zap className="h-3.5 w-3.5 text-amber-500" />}
                          {a.type === 'lock' && <Lock className="h-3.5 w-3.5 text-amber-500" />}
                          {a.type === 'move' && <TrendingUp className="h-3.5 w-3.5 text-blue-500" />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-[12px] font-medium leading-relaxed">{a.text}</p>
                          <p className="text-[10px] text-muted-foreground mt-0.5">{a.time}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </DemoSection>

                <DemoSection title="Best Edges — All Sports" icon={Zap} badge="Edge Scanner">
                  <div className="overflow-x-auto -mx-3 sm:-mx-5">
                    <div className="grid grid-cols-9 gap-2 px-3 sm:px-0 py-2 text-[7px] sm:text-[9px] text-muted-foreground/50 uppercase tracking-wider font-semibold border-b border-border/30 min-w-[700px]">
                      <span>Sport</span><span className="col-span-2">Game</span><span>Side</span><span>Odds</span><span>Edge</span><span>Tier</span><span>Conf</span><span></span>
                    </div>
                    {demoEdges.map((e) => {
                      const Icon = sportIcons[e.sport] || Zap;
                      return (
                        <div key={e.id} className="grid grid-cols-9 gap-2 px-3 sm:px-0 py-2 sm:py-2.5 items-center border-b border-border/10 hover:bg-primary/5 transition-all cursor-pointer min-w-[700px] text-[8px] sm:text-[10px]">
                          <span className="flex items-center gap-1 text-muted-foreground"><Icon className="h-2.5 w-2.5 sm:h-3.5 sm:w-3.5" /> <span className="hidden sm:inline">{e.sport}</span><span className="sm:hidden">{e.sport.substring(0, 2)}</span></span>
                          <span className="col-span-2 font-medium">{e.game}</span>
                          <span className="font-medium text-[7px] sm:text-[11px]">{e.team.substring(0, 3)} {e.side}</span>
                          <span className="tabular-nums text-[7px] sm:text-[11px]">{e.odds > 0 ? '+' : ''}{e.odds}</span>
                          <span className="font-bold text-emerald-400 tabular-nums text-[7px] sm:text-[11px]">+{e.edge}%</span>
                          <span className={`inline-flex w-fit px-1.5 sm:px-2.5 py-0.5 rounded text-[6px] sm:text-[9px] font-bold uppercase ${e.tier === 'A' ? 'bg-primary/15 text-primary' : 'bg-amber-500/15 text-amber-500'}`}>{e.tier}</span>
                          <div className="flex items-center gap-1">
                            <div className="flex-1 h-1 sm:h-1.5 rounded-full bg-muted/50 overflow-hidden"><div className="h-full rounded-full bg-gradient-to-r from-primary/60 to-primary" style={{ width: `${e.conf}%` }} /></div>
                            <span className="text-[6px] sm:text-[10px] tabular-nums text-muted-foreground w-6 sm:w-8">{e.conf}%</span>
                          </div>
                          <span className="flex justify-center">{e.lock && <Lock className="h-2.5 w-2.5 sm:h-3 sm:w-3 text-amber-500" />}</span>
                        </div>
                      );
                    })}
                  </div>
                </DemoSection>
              </div>
            )}

            {/* ── PLAYER PROPS TAB ── */}
            {demoTab === 'props' && (
              <div className="space-y-3 sm:space-y-5 animate-fade-up" style={{ animationDuration: '0.5s', animationFillMode: 'forwards' }}>
                <div className="flex items-center gap-1.5 flex-wrap">
                  {['All', 'Total Bases', 'Strikeouts', 'Points', 'Hits', 'Rebounds', 'Pass Yards'].map(f => (
                    <span key={f} className={`px-2 sm:px-3.5 py-1 sm:py-1.5 text-[8px] sm:text-[10px] font-medium rounded-md sm:rounded-lg border cursor-pointer transition-all ${f === 'All' ? 'bg-primary/10 border-primary/30 text-primary' : 'border-border/50 text-muted-foreground hover:text-foreground hover:border-muted-foreground/30'}`}>{f}</span>
                  ))}
                </div>

                <DemoSection title="Player Prop Board" icon={Target} badge="All Sports">
                  <div className="overflow-x-auto -mx-3 sm:-mx-5">
                    <div className="grid grid-cols-9 gap-2 px-3 sm:px-0 py-2 text-[7px] sm:text-[9px] text-muted-foreground/50 uppercase tracking-wider font-semibold border-b border-border/30 min-w-[700px]">
                      <span className="col-span-2">Player</span><span>Team</span><span>Prop</span><span>Side</span><span>Line</span><span>Edge</span><span>Book</span><span>Odds</span>
                    </div>
                    {demoProps.map((p, i) => (
                      <div key={i} className="grid grid-cols-9 gap-2 px-3 sm:px-0 py-2 sm:py-2.5 items-center border-b border-border/10 hover:bg-primary/5 transition-all cursor-pointer min-w-[700px] text-[8px] sm:text-[10px]">
                        <span className="col-span-2 font-medium text-[7px] sm:text-[12px]">{p.player.substring(0, 8)}</span>
                        <span className="text-muted-foreground">{p.team}</span>
                        <span className="text-muted-foreground text-[7px] sm:text-[11px]">{p.prop.substring(0, 4)}</span>
                        <span className={`font-bold uppercase text-[7px] sm:text-[10px] ${p.side === 'OVER' ? 'text-emerald-400' : 'text-red-400'}`}>{p.side}</span>
                        <span className="tabular-nums text-[7px] sm:text-[11px]">{p.line}</span>
                        <span className="font-bold text-emerald-400 tabular-nums text-[7px] sm:text-[11px]">+{p.edge}%</span>
                        <span className="text-muted-foreground text-[7px] sm:text-[10px]">{p.book.substring(0, 3)}</span>
                        <span className="tabular-nums text-[7px] sm:text-[11px]">{p.odds > 0 ? '+' : ''}{p.odds}</span>
                      </div>
                    ))}
                  </div>
                </DemoSection>

                <div className="glass rounded-lg sm:rounded-xl p-3 sm:p-4 flex items-center gap-2 sm:gap-3 border-primary/10">
                  <div className="h-7 w-7 sm:h-9 sm:w-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0"><ExternalLink className="h-3 w-3 sm:h-4 sm:w-4 text-primary" /></div>
                  <div className="min-w-0">
                    <p className="text-[9px] sm:text-[12px] font-medium">Click any player for deep analysis</p>
                    <p className="text-[8px] sm:text-[11px] text-muted-foreground">Opens Prop Detail with matchup data &amp; breakdown.</p>
                  </div>
                </div>
              </div>
            )}

            {/* ── BvP INTELLIGENCE TAB ── */}
            {demoTab === 'bvp' && (
              <div className="space-y-3 sm:space-y-5 animate-fade-up" style={{ animationDuration: '0.5s', animationFillMode: 'forwards' }}>
                <DemoSection title="Batter vs. Pitcher Matchups" icon={CircleDot} badge="MLB Intelligence">
                  <div className="overflow-x-auto -mx-3 sm:-mx-5">
                    <div className="grid grid-cols-8 gap-2 px-3 sm:px-0 py-2 text-[7px] sm:text-[9px] text-muted-foreground/50 uppercase tracking-wider font-semibold border-b border-border/30 min-w-[650px]">
                      <span className="col-span-2">Batter</span><span className="col-span-2">vs. Pitcher</span><span>PA</span><span>AVG/SLG</span><span>K Rate</span><span>Edge</span>
                    </div>
                    {demoBvP.map((m, i) => (
                      <div key={i} className="grid grid-cols-8 gap-2 px-3 sm:px-0 py-2 sm:py-3 items-center border-b border-border/10 hover:bg-primary/5 transition-all min-w-[650px] text-[8px] sm:text-[10px]">
                        <span className="col-span-2 font-medium text-[7px] sm:text-[12px]">{m.batter.substring(0, 8)}</span>
                        <span className="col-span-2 text-muted-foreground text-[7px] sm:text-[11px]">{m.pitcher.substring(0, 8)}</span>
                        <span className="tabular-nums text-[7px] sm:text-[11px]">{m.pa}</span>
                        <span className="tabular-nums text-[7px] sm:text-[11px]">{m.avg} / {m.slg}</span>
                        <span className="tabular-nums text-[7px] sm:text-[11px]">{m.k_rate}</span>
                        <span className={`font-bold px-1.5 sm:px-2.5 py-0.5 rounded text-[6px] sm:text-[10px] w-fit ${
                          m.edge === 'Strong' ? 'bg-emerald-500/15 text-emerald-400' :
                          m.edge === 'Moderate' ? 'bg-amber-500/15 text-amber-400' :
                          'bg-red-500/15 text-red-400'
                        }`}>{m.edge.substring(0, 3)}</span>
                      </div>
                    ))}
                  </div>
                </DemoSection>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
                  <DemoSection title="Pitcher Sequencing" icon={Activity} badge="Pitch Mix">
                    <div className="space-y-2 sm:space-y-3">
                      {[
                        { pitch: 'Fourseam Fastball', pct: 42, velo: '95.2', whiff: '24%' },
                        { pitch: 'Slider', pct: 28, velo: '87.1', whiff: '38%' },
                        { pitch: 'Changeup', pct: 18, velo: '86.4', whiff: '32%' },
                        { pitch: 'Curveball', pct: 12, velo: '79.8', whiff: '29%' },
                      ].map((p, i) => (
                        <div key={i} className="flex items-center gap-2 sm:gap-3 text-[8px] sm:text-[10px]">
                          <span className="font-medium w-20 sm:w-32 truncate">{p.pitch}</span>
                          <div className="flex-1 h-1.5 sm:h-2 rounded-full bg-muted/30 overflow-hidden"><div className="h-full rounded-full bg-gradient-to-r from-primary/40 to-primary" style={{ width: `${p.pct}%` }} /></div>
                          <span className="tabular-nums text-muted-foreground w-6 sm:w-8">{p.pct}%</span>
                          <span className="tabular-nums text-muted-foreground w-8 sm:w-12 hidden sm:inline">{p.velo}</span>
                          <span className="tabular-nums text-emerald-400 w-7 sm:w-8">{p.whiff}</span>
                        </div>
                      ))}
                    </div>
                  </DemoSection>

                  <DemoSection title="Lineup Impact" icon={TrendingUp} badge="Construction">
                    <div className="space-y-1.5 sm:space-y-2.5">
                      {[
                        { pos: '1', player: 'Mookie Betts', impact: '+2.1%', status: 'confirmed' },
                        { pos: '2', player: 'Shohei Ohtani', impact: '+3.4%', status: 'confirmed' },
                        { pos: '3', player: 'Freddie Freeman', impact: '+1.8%', status: 'confirmed' },
                        { pos: '4', player: 'Teoscar Hernandez', impact: '+0.9%', status: 'projected' },
                      ].map((l, i) => (
                        <div key={i} className="flex items-center gap-2 sm:gap-3 py-1 sm:py-1.5 text-[8px] sm:text-[10px]">
                          <span className="text-muted-foreground/50 w-3 font-bold">{l.pos}</span>
                          <span className="font-medium flex-1 truncate text-[7px] sm:text-[12px]">{l.player}</span>
                          <span className="font-bold text-emerald-400 tabular-nums whitespace-nowrap">{l.impact}</span>
                          <span className={`uppercase font-bold px-1 sm:px-2 py-0.5 rounded text-[6px] sm:text-[9px] whitespace-nowrap ${l.status === 'confirmed' ? 'text-emerald-400 bg-emerald-500/10' : 'text-amber-400 bg-amber-500/10'}`}>{l.status.substring(0, 4)}</span>
                        </div>
                      ))}
                    </div>
                  </DemoSection>
                </div>
              </div>
            )}

            {/* ── LINE SHOPPING TAB ── */}
            {demoTab === 'lineshop' && (
              <div className="animate-fade-up" style={{ animationDuration: '0.5s', animationFillMode: 'forwards' }}>
                <DemoSection title="Line Shopping — Best Available Odds" icon={Search} badge="All Books">
                  <div className="overflow-x-auto -mx-3 sm:-mx-5">
                    <div className="grid grid-cols-8 gap-2 px-3 sm:px-0 py-2 text-[7px] sm:text-[9px] text-muted-foreground/50 uppercase tracking-wider font-semibold border-b border-border/30 min-w-[650px]">
                      <span className="col-span-2">Game / Market</span><span className="text-[6px] sm:text-[8px]">FD</span><span className="text-[6px] sm:text-[8px]">DK</span><span className="text-[6px] sm:text-[8px]">MGM</span><span className="text-[6px] sm:text-[8px]">CZR</span><span>Best</span><span>Odds</span>
                    </div>
                    {demoLineShop.map((l, i) => (
                      <div key={i} className="grid grid-cols-8 gap-2 px-3 sm:px-0 py-2 sm:py-3 items-center border-b border-border/10 hover:bg-primary/5 transition-all min-w-[650px] text-[8px] sm:text-[10px]">
                        <div className="col-span-2 min-w-0">
                          <p className="font-medium text-[7px] sm:text-[12px] truncate">{l.game}</p>
                          <p className="text-muted-foreground text-[6px] sm:text-[10px] truncate">{l.market.substring(0, 10)}</p>
                        </div>
                        {[l.fd, l.dk, l.mgm, l.czr].map((odds, j) => (
                          <span key={j} className={`tabular-nums text-[7px] sm:text-[11px] ${odds === Math.max(l.fd, l.dk, l.mgm, l.czr) ? 'font-bold text-emerald-400' : 'text-muted-foreground'}`}>{odds > 0 ? '+' : ''}{odds}</span>
                        ))}
                        <span className="font-semibold text-primary text-[7px] sm:text-[10px]">{l.best.substring(0, 3)}</span>
                        <span className="font-bold text-emerald-400 tabular-nums text-[7px] sm:text-[11px]">{l.bestOdds > 0 ? '+' : ''}{l.bestOdds}</span>
                      </div>
                    ))}
                  </div>
                </DemoSection>
              </div>
            )}

            {/* ── BET TRACKER TAB ── */}
            {demoTab === 'tracker' && (
              <div className="space-y-3 sm:space-y-5 animate-fade-up" style={{ animationDuration: '0.5s', animationFillMode: 'forwards' }}>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
                  {[
                    { label: 'Open Bets', val: '3', icon: Clock, color: '', bg: 'from-muted/30 to-transparent' },
                    { label: 'Today P/L', val: '+$40', icon: DollarSign, color: 'text-emerald-400', bg: 'from-emerald-500/10 to-transparent' },
                    { label: 'Win Rate', val: '66.7%', icon: Percent, color: '', bg: 'from-muted/30 to-transparent' },
                    { label: 'Total Profit', val: '+$89', icon: TrendingUp, color: 'text-emerald-400', bg: 'from-emerald-500/10 to-transparent' },
                  ].map((s, i) => (
                    <div key={i} className={`bg-gradient-to-br ${s.bg} border border-border/50 rounded-lg sm:rounded-xl p-2.5 sm:p-4`}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[8px] sm:text-[10px] text-muted-foreground uppercase tracking-wider">{s.label}</span>
                        <s.icon className={`h-3 w-3 sm:h-3.5 sm:w-3.5 ${s.color || 'text-muted-foreground'}`} />
                      </div>
                      <span className={`text-base sm:text-xl font-black tabular-nums ${s.color}`}>{s.val}</span>
                    </div>
                  ))}
                </div>

                <DemoSection title="Bet History" icon={ClipboardList} badge="Auto-Graded">
                  <div className="overflow-x-auto -mx-3 sm:-mx-5">
                    <div className="grid grid-cols-7 gap-2 px-3 sm:px-0 py-2 text-[7px] sm:text-[9px] text-muted-foreground/50 uppercase tracking-wider font-semibold border-b border-border/30">
                      <span>Date</span><span className="col-span-2">Game</span><span>Side</span><span>Odds</span><span>Amt</span><span>Result</span>
                    </div>
                    {demoBets.map((b, i) => (
                      <div key={i} className="grid grid-cols-7 gap-2 px-3 sm:px-0 py-2 sm:py-2.5 items-center border-b border-border/10 hover:bg-muted/30 transition-all text-[8px] sm:text-[10px]">
                        <span className="text-muted-foreground text-[7px] sm:text-[10px]">{b.date}</span>
                        <span className="col-span-2 font-medium text-[7px] sm:text-[12px] truncate">{b.game}</span>
                        <span className="text-[7px] sm:text-[11px] truncate">{b.side}</span>
                        <span className="tabular-nums text-[7px] sm:text-[11px]">{b.odds > 0 ? '+' : ''}{b.odds}</span>
                        <span className="tabular-nums text-[7px] sm:text-[11px]">{b.amount}</span>
                        <span className={`font-bold uppercase text-[6px] sm:text-[10px] ${b.result === 'win' ? 'text-emerald-400' : b.result === 'loss' ? 'text-red-400' : 'text-muted-foreground'}`}>
                          {b.result === 'pending' ? 'Pend' : `${b.result} ${b.profit}`}
                        </span>
                      </div>
                    ))}
                  </div>
                </DemoSection>
              </div>
            )}

            {/* ── ANALYTICS TAB ── */}
            {demoTab === 'analytics' && (
              <div className="space-y-3 sm:space-y-5 animate-fade-up" style={{ animationDuration: '0.5s', animationFillMode: 'forwards' }}>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
                  {[
                    { label: 'Total ROI', val: '+14.7%', color: 'text-emerald-400' },
                    { label: 'CLV', val: '+2.3%', color: 'text-emerald-400' },
                    { label: 'Units Won', val: '+28.4', color: 'text-emerald-400' },
                    { label: 'Bankroll', val: '$2,840', color: 'text-foreground' },
                  ].map((s, i) => (
                    <div key={i} className="bg-gradient-to-br from-muted/20 to-transparent border border-border/50 rounded-lg sm:rounded-xl p-2.5 sm:p-4">
                      <span className="text-[8px] sm:text-[10px] text-muted-foreground uppercase tracking-wider">{s.label}</span>
                      <p className={`text-base sm:text-xl font-black tabular-nums mt-1 ${s.color}`}>{s.val}</p>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
                  <DemoSection title="Bankroll Trend (7 days)" icon={TrendingUp}>
                    <div className="h-32 sm:h-48 flex items-end gap-1 sm:gap-2 px-1 sm:px-2">
                      {demoChartData.map((d, i) => {
                        const height = ((d.bankroll - 950) / 350) * 100;
                        return (
                          <div key={i} className="flex-1 flex flex-col items-center gap-0.5 sm:gap-1 group">
                            <span className="text-[7px] sm:text-[9px] tabular-nums text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity">${d.bankroll}</span>
                            <div className="w-full rounded-t-md relative overflow-hidden transition-all group-hover:scale-105" style={{ height: `${height}%` }}>
                              <div className="absolute inset-0 bg-gradient-to-t from-primary/50 to-primary/10 rounded-t-md" />
                              <div className="absolute inset-0 bg-gradient-to-t from-primary/30 to-transparent rounded-t-md animate-shimmer" />
                            </div>
                            <span className="text-[7px] sm:text-[9px] text-muted-foreground">{d.day}</span>
                          </div>
                        );
                      })}
                    </div>
                  </DemoSection>

                  <DemoSection title="Performance by Tier" icon={BarChart3}>
                    <div className="space-y-3 sm:space-y-4">
                      {[
                        { tier: 'Tier A', bets: 24, winRate: '68%', roi: '+18.2%', color: 'from-primary/60 to-primary' },
                        { tier: 'Tier B', bets: 41, winRate: '59%', roi: '+11.4%', color: 'from-amber-500/60 to-amber-500' },
                        { tier: 'All Bets', bets: 65, winRate: '62%', roi: '+14.7%', color: 'from-muted-foreground/40 to-muted-foreground' },
                      ].map((t, i) => (
                        <div key={i}>
                          <div className="flex items-center justify-between mb-1 sm:mb-1.5">
                            <span className="text-[9px] sm:text-[12px] font-medium">{t.tier}</span>
                            <div className="flex items-center gap-1.5 sm:gap-3 text-[8px] sm:text-[10px] text-muted-foreground">
                              <span>{t.bets} bets</span>
                              <span className="hidden sm:inline">{t.winRate} win</span>
                              <span className="font-bold text-emerald-400">{t.roi}</span>
                            </div>
                          </div>
                          <div className="h-1.5 sm:h-2 rounded-full bg-muted/30 overflow-hidden">
                            <div className={`h-full rounded-full bg-gradient-to-r ${t.color}`} style={{ width: t.winRate }} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </DemoSection>
                </div>

                <DemoSection title="Discipline Score" icon={Shield}>
                  <div className="flex items-center gap-3 sm:gap-6">
                    <div className="relative h-20 w-20 sm:h-24 sm:w-24 shrink-0">
                      <svg className="h-20 w-20 sm:h-24 sm:w-24 -rotate-90" viewBox="0 0 100 100">
                        <circle cx="50" cy="50" r="42" fill="none" stroke="currentColor" strokeWidth="8" className="text-muted/20" />
                        <circle cx="50" cy="50" r="42" fill="none" stroke="url(#gaugeGradient)" strokeWidth="8" strokeDasharray={`${82 * 2.64} ${264 - 82 * 2.64}`} strokeLinecap="round" />
                        <defs>
                          <linearGradient id="gaugeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                            <stop offset="0%" stopColor="hsl(160, 50%, 42%)" />
                            <stop offset="100%" stopColor="hsl(160, 60%, 55%)" />
                          </linearGradient>
                        </defs>
                      </svg>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-lg sm:text-2xl font-black text-emerald-400">82</span>
                      </div>
                    </div>
                    <div className="flex-1 space-y-1 sm:space-y-2 min-w-0">
                      {[
                        { label: 'System Adherence', val: '94%' },
                        { label: 'Bet Frequency', val: 'Healthy' },
                        { label: 'Loss Streak', val: 'None' },
                        { label: 'Tilt Risk', val: 'Low' },
                      ].map((d, i) => (
                        <div key={i} className="flex items-center justify-between text-[8px] sm:text-[11px]">
                          <span className="text-muted-foreground">{d.label}</span>
                          <span className="font-medium text-[7px] sm:text-[10px]">{d.val}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </DemoSection>
              </div>
            )}
          </div>

          {/* Unlock overlay */}
          <div className="relative">
            <div className="h-16 sm:h-28 bg-gradient-to-t from-background via-background/95 to-transparent" />
            <div className="absolute inset-0 flex items-center justify-center px-4">
              <button onClick={scrollToPricing} className="group px-6 sm:px-10 py-2.5 sm:py-3.5 text-xs sm:text-sm font-bold rounded-lg sm:rounded-xl bg-gradient-to-r from-primary to-emerald-500 text-white hover:shadow-lg sm:hover:shadow-xl hover:shadow-primary/30 transition-all hover:scale-[1.02] whitespace-nowrap">
                Unlock Full Access <ArrowRight className="h-3 w-3 sm:h-4 sm:w-4 inline ml-1 sm:ml-1.5 group-hover:translate-x-0.5 transition-transform" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          WHAT'S INSIDE — Feature Grid
          ═══════════════════════════════════════════ */}
      <section ref={featuresReveal.ref} className="relative border-t border-border/30 overflow-hidden">
        <div className="absolute inset-0 dot-grid opacity-20 pointer-events-none" />
        <FloatingParticles count={15} colors={['bg-primary/6', 'bg-emerald-400/5', 'bg-teal-300/4']} />
        <div className="relative max-w-5xl mx-auto px-4 sm:px-6 py-16 sm:py-20">
          <div className={`text-center mb-8 sm:mb-12 transition-all duration-700 ${featuresReveal.visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
            <span className="inline-block text-[9px] sm:text-[10px] font-bold uppercase tracking-widest text-primary/80 mb-2 sm:mb-3">Platform Features</span>
            <h2 className="text-lg sm:text-2xl md:text-3xl lg:text-4xl font-black tracking-tight">What's Inside Silent Edge</h2>
            <p className="text-xs sm:text-sm text-muted-foreground mt-2 sm:mt-3">Everything you need to find, place, and track winning bets</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5">
            {features.map((f, i) => (
              <div
                key={i}
                className={`card-glow glass rounded-lg sm:rounded-xl p-3 sm:p-6 transition-all duration-500 ${featuresReveal.visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}
                style={{ transitionDelay: `${i * 100}ms` }}
              >
                <div className="h-9 w-9 sm:h-10 sm:w-10 rounded-lg sm:rounded-xl bg-gradient-to-br from-primary/15 to-primary/5 border border-primary/20 flex items-center justify-center mb-3 sm:mb-4">
                  <f.icon className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
                </div>
                <h3 className="text-xs sm:text-sm font-bold mb-1.5 sm:mb-2">{f.title}</h3>
                <p className="text-[11px] sm:text-[12px] text-muted-foreground leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          COMPARISON SECTION
          ═══════════════════════════════════════════ */}
      <section ref={comparisonReveal.ref} className="border-t border-border/30 relative overflow-hidden">
        {/* Ambient section glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[400px] bg-gradient-to-r from-primary/[0.06] to-emerald-500/[0.04] rounded-full blur-[120px] pointer-events-none animate-glow-pulse" />
        <div className={`max-w-4xl mx-auto px-4 sm:px-6 py-16 sm:py-20 transition-all duration-700 ${comparisonReveal.visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          <div className="text-center mb-8 sm:mb-12">
            <span className="inline-block text-[9px] sm:text-[10px] font-bold uppercase tracking-widest text-primary/80 mb-2 sm:mb-3">Why Silent Edge</span>
            <h2 className="text-lg sm:text-2xl md:text-3xl lg:text-4xl font-black tracking-tight">Silent Edge vs. Paying for Picks</h2>
            <p className="text-xs sm:text-sm text-muted-foreground mt-2 sm:mt-3">You already know the difference. Here's the math.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
            <div className="rounded-lg sm:rounded-2xl border border-red-500/20 bg-red-500/[0.02] p-4 sm:p-7 glass">
              <div className="flex items-center gap-2 mb-4 sm:mb-5"><AlertTriangle className="h-4 w-4 sm:h-5 sm:w-5 text-red-400" /><h3 className="text-xs sm:text-sm font-bold text-red-400">Paying for Picks</h3></div>
              <div className="space-y-2.5 sm:space-y-3.5">
                {['$100–300/mo for picks','No transparency','You learn nothing','They win either way','Conflicting signals','No bankroll tools'].map((item, i) => (
                  <div key={i} className="flex items-start gap-2"><span className="text-red-400 mt-0.5 text-xs sm:text-sm font-bold shrink-0">✕</span><span className="text-[11px] sm:text-[12px] text-muted-foreground leading-relaxed">{item}</span></div>
                ))}
              </div>
            </div>
            <div className="rounded-lg sm:rounded-2xl border-2 border-primary/30 bg-primary/[0.02] p-4 sm:p-7 glass">
              <div className="flex items-center gap-2 mb-4 sm:mb-5"><Zap className="h-4 w-4 sm:h-5 sm:w-5 text-primary" /><h3 className="text-xs sm:text-sm font-bold text-primary">Silent Edge</h3></div>
              <div className="space-y-2.5 sm:space-y-3.5">
                {['$49.99/mo — full system','Transparent methodology','Learn like a sharp','Your process improves','One unified system','Built-in discipline tools'].map((item, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <div className="h-4 w-4 rounded-full bg-primary/15 flex items-center justify-center shrink-0 mt-0.5"><Check className="h-2.5 w-2.5 text-primary" /></div>
                    <span className="text-[11px] sm:text-[12px] text-muted-foreground leading-relaxed">{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          TESTIMONIALS
          ═══════════════════════════════════════════ */}
      <section ref={testimonialReveal.ref} className="border-t border-border/30 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/[0.02] to-transparent pointer-events-none" />
        <div className={`relative max-w-4xl mx-auto px-4 sm:px-6 py-14 sm:py-16 transition-all duration-700 ${testimonialReveal.visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          <div className="text-center mb-8 sm:mb-10">
            <span className="inline-block text-[9px] sm:text-[10px] font-bold uppercase tracking-widest text-primary/80 mb-2 sm:mb-3">Early Access</span>
            <h2 className="text-lg sm:text-xl md:text-2xl font-black tracking-tight">What Members Are Saying</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {testimonials.map((t, i) => (
              <div
                key={i}
                className={`card-glow glass rounded-lg sm:rounded-xl p-3 sm:p-6 transition-all duration-500 ${testimonialReveal.visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}
                style={{ transitionDelay: `${i * 120}ms` }}
              >
                <div className="flex gap-0.5 mb-3 sm:mb-4">{[1,2,3,4,5].map(s => <Star key={s} className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-amber-400 fill-amber-400" />)}</div>
                <p className="text-[11px] sm:text-[12px] text-muted-foreground leading-relaxed italic mb-4 sm:mb-5 line-clamp-3">"{t.text}"</p>
                <div className="flex items-center gap-2 pt-3 sm:pt-4 border-t border-border/30">
                  <div className="h-8 w-8 sm:h-9 sm:w-9 rounded-full bg-gradient-to-br from-primary/25 to-emerald-500/10 text-primary flex items-center justify-center text-[9px] sm:text-[10px] font-bold border border-primary/20 shrink-0">
                    <User className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[10px] sm:text-[11px] font-semibold block truncate">{t.name}</span>
                    <p className="text-[9px] sm:text-[10px] text-muted-foreground truncate">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          BOTTOM PRICING + LIFETIME
          ═══════════════════════════════════════════ */}
      <section id="pricing-section" ref={bottomPricingReveal.ref} className="border-t border-border/30 relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute bottom-[10%] left-1/2 -translate-x-1/2 w-[900px] h-[500px] bg-gradient-to-r from-primary/8 via-emerald-500/6 to-primary/8 rounded-full blur-[120px] animate-glow-strong" />
          <div className="absolute top-[20%] right-[10%] w-[400px] h-[400px] bg-teal-400/5 rounded-full blur-[100px] animate-glow-strong" style={{ animationDelay: '1.5s' }} />
        </div>
        <div className={`relative max-w-5xl mx-auto px-4 sm:px-6 py-16 sm:py-20 transition-all duration-700 ${bottomPricingReveal.visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          <div className="text-center mb-8 sm:mb-12">
            <span className="inline-block text-[9px] sm:text-[10px] font-bold uppercase tracking-widest text-primary/80 mb-2 sm:mb-3">Get Started</span>
            <h2 className="text-lg sm:text-2xl md:text-3xl lg:text-4xl font-black tracking-tight mb-2 sm:mb-3">Ready to Find Your Own Edge?</h2>
            <p className="text-xs sm:text-sm text-muted-foreground">Full access to all features. Cancel anytime.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
            {plans.map((plan, idx) => {
              const isPopular = plan.badge === 'Most Popular';
              const isBestValue = plan.badge === 'Best Value';
              return (
                <div key={plan.id} className={`relative rounded-2xl border-2 p-5 sm:p-7 transition-all duration-500 card-glow ${
                  isPopular ? 'border-primary bg-primary/[0.03] shadow-2xl shadow-primary/20 md:scale-[1.03]'
                  : isBestValue ? 'border-emerald-500/40 bg-emerald-500/[0.02] shadow-xl'
                  : 'border-border/60 bg-card/60 glass'
                }`}>
                  {plan.badge && (
                    <div className={`absolute -top-3 sm:-top-3.5 left-1/2 -translate-x-1/2 z-20 px-3 sm:px-5 py-1 sm:py-1.5 rounded-full text-[8px] sm:text-[10px] font-bold uppercase tracking-wider shadow-lg ${
                      isPopular ? 'bg-gradient-to-r from-primary to-emerald-500 text-white' : 'bg-gradient-to-r from-emerald-500 to-green-600 text-white'
                    }`}>{plan.badge}</div>
                  )}
                  <div className="relative z-10">
                    <div className="text-center mb-5 sm:mb-6">
                      <h3 className="text-xs sm:text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-3 sm:mb-4">{plan.name}</h3>
                      <div className="flex items-baseline justify-center gap-1">
                        <span className="text-2xl sm:text-4xl md:text-5xl font-black tabular-nums">${plan.price.toFixed(2)}</span>
                        <span className="text-xs sm:text-sm text-muted-foreground">{plan.period}</span>
                      </div>
                      <p className="text-[10px] sm:text-[11px] text-muted-foreground mt-1.5 sm:mt-2">{plan.description}</p>
                    </div>
                    <div className="space-y-2 sm:space-y-2.5 mb-5 sm:mb-7">
                      {plan.features.map((f, i) => (
                        <div key={i} className="flex items-start gap-2">
                          <div className={`h-4 w-4 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${isPopular ? 'bg-primary/15' : isBestValue ? 'bg-emerald-500/15' : 'bg-muted'}`}>
                            <Check className={`h-2.5 w-2.5 ${isPopular ? 'text-primary' : isBestValue ? 'text-emerald-500' : 'text-muted-foreground'}`} />
                          </div>
                          <span className="text-[11px] sm:text-[12px] text-muted-foreground leading-relaxed">{f}</span>
                        </div>
                      ))}
                    </div>
                    <button
                      onClick={() => checkout(plan.id as PlanKey)}
                      disabled={checkoutLoading}
                      className={`w-full py-2.5 sm:py-3 text-xs sm:text-sm font-bold rounded-lg sm:rounded-xl transition-all duration-300 disabled:opacity-60 disabled:cursor-not-allowed ${
                      isPopular
                        ? 'bg-gradient-to-r from-primary to-emerald-500 text-white hover:shadow-lg hover:shadow-primary/25 hover:scale-[1.01]'
                        : isBestValue
                        ? 'bg-gradient-to-r from-emerald-500 to-green-600 text-white hover:shadow-lg hover:shadow-emerald-500/25 hover:scale-[1.01]'
                        : 'bg-secondary text-secondary-foreground hover:bg-muted border border-border/50'
                    }`}>
                      {loadingPlan === plan.id ? (
                        <span className="flex items-center justify-center gap-2"><Loader2 className="h-3.5 w-3.5 sm:h-4 sm:w-4 animate-spin" /> Processing...</span>
                      ) : 'Subscribe'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <p className="text-center text-[10px] sm:text-[11px] text-muted-foreground/60 mt-6 sm:mt-8 px-2">
            Subscriptions auto-renew until canceled. Cancel anytime from your account settings.
          </p>
          <p className="text-center text-[10px] sm:text-[11px] text-muted-foreground/60 mt-2 px-2">Join the bettors who stopped buying picks and started building an edge.</p>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          FOOTER
          ═══════════════════════════════════════════ */}
      <footer className="border-t border-border/30 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-t from-primary/[0.02] to-transparent pointer-events-none" />
        <div className="relative max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">
            <div className="flex items-center gap-2">
              <div className="h-7 w-7 sm:h-8 sm:w-8 rounded-lg bg-gradient-to-br from-primary/20 to-emerald-500/10 border border-primary/30 flex items-center justify-center shrink-0">
                <span className="text-[10px] sm:text-xs font-black text-primary">S</span>
              </div>
              <div>
                <span className="text-xs sm:text-sm font-bold">Silent Edge</span>
                <p className="text-[8px] sm:text-[9px] text-muted-foreground/40 uppercase tracking-widest">Discipline. Data. Edge.</p>
              </div>
            </div>
            <div className="flex items-center gap-3 sm:gap-6 flex-wrap justify-center">
              <button onClick={scrollToDemo} className="text-[10px] sm:text-[11px] text-muted-foreground/50 hover:text-foreground transition-colors">Features</button>
              <button onClick={scrollToPricing} className="text-[10px] sm:text-[11px] text-muted-foreground/50 hover:text-foreground transition-colors">Pricing</button>
              <button onClick={() => navigate('/auth')} className="text-[10px] sm:text-[11px] text-muted-foreground/50 hover:text-foreground transition-colors">Log In</button>
            </div>
            <p className="text-[9px] sm:text-[10px] text-muted-foreground/30 md:ml-auto">&copy; {new Date().getFullYear()} Silent Edge</p>
          </div>
          <p className="text-center text-[9px] sm:text-[10px] text-muted-foreground/30 mt-6">
            Silent Edge is an information service. We do not accept bets. Please gamble responsibly.{' '}
            <a href="tel:1-800-426-2537" className="hover:text-primary/50 transition-colors">1-800-GAMBLER</a>
          </p>
        </div>
      </footer>
    </div>
  );
}
