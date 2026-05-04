import { useState } from 'react';
import { toast } from 'sonner';
import { Eye, EyeOff, Key, Database, Sliders, DollarSign, Monitor, RefreshCw, Shield, Brain, Film, Zap, Target, TrendingUp, BarChart3, AlertTriangle, ChevronDown, ChevronRight, Info } from 'lucide-react';
import { SPORTSBOOKS } from '@/lib/types';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { useSportsVisibility } from '@/hooks/use-sports-visibility';

function Section({ icon: Icon, title, description, defaultOpen = true, children }: { icon: React.ElementType; title: string; description: string; defaultOpen?: boolean; children: React.ReactNode }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="bg-card border border-border rounded-lg overflow-hidden">
      <button onClick={() => setOpen(!open)} className="w-full flex items-center gap-3 p-3 sm:p-5 text-left hover:bg-muted/30 transition-colors">
        <Icon className="h-5 w-5 text-primary shrink-0" />
        <div className="flex-1 min-w-0">
          <h2 className="text-xs sm:text-sm font-semibold">{title}</h2>
          <p className="text-[10px] sm:text-xs text-muted-foreground mt-0.5">{description}</p>
        </div>
        {open ? <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0" /> : <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />}
      </button>
      {open && <div className="px-3 sm:px-5 pb-3 sm:pb-5 border-t border-border/50 pt-3 sm:pt-4 space-y-3 sm:space-y-4">{children}</div>}
    </div>
  );
}

function ControlRow({ label, description, children }: { label: string; description?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 sm:gap-4 py-2 sm:py-2.5 border-b border-border/30 last:border-0">
      <div className="min-w-0">
        <span className="text-xs sm:text-sm font-medium">{label}</span>
        {description && <p className="text-[10px] sm:text-xs text-muted-foreground mt-0.5">{description}</p>}
      </div>
      <div className="shrink-0 w-full sm:w-auto">{children}</div>
    </div>
  );
}

function SliderRow({ label, description, value, min, max, step, unit, onChange }: { label: string; description?: string; value: number; min: number; max: number; step: number; unit: string; onChange: (v: number) => void }) {
  return (
    <div className="py-2.5 border-b border-border/30 last:border-0">
      <div className="flex items-center justify-between mb-2">
        <div>
          <span className="text-sm font-medium">{label}</span>
          {description && <p className="text-xs text-muted-foreground mt-0.5">{description}</p>}
        </div>
        <span className="text-sm font-mono font-semibold text-primary tabular-nums">{value}{unit}</span>
      </div>
      <Slider value={[value]} min={min} max={max} step={step} onValueChange={([v]) => onChange(v)} className="w-full" />
    </div>
  );
}

function SelectControl({ value, options, onChange }: { value: string; options: { value: string; label: string }[]; onChange: (v: string) => void }) {
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)} className="bg-muted border border-border rounded-md px-3 py-1.5 text-sm font-medium focus:outline-none focus:ring-1 focus:ring-primary">
      {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  );
}

function FieldRow({ label, value, secret }: { label: string; value: string; secret?: boolean }) {
  const [show, setShow] = useState(false);
  return (
    <div className="flex items-center justify-between py-2 border-b border-border/30 last:border-0">
      <span className="text-sm text-muted-foreground">{label}</span>
      <div className="flex items-center gap-2">
        <span className="text-sm tabular-nums font-medium">{secret && !show ? '••••••••••••' : value}</span>
        {secret && (
          <button onClick={() => setShow(!show)} className="text-muted-foreground hover:text-foreground transition-colors">
            {show ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
          </button>
        )}
      </div>
    </div>
  );
}

function ImpactNote({ text }: { text: string }) {
  return (
    <div className="flex items-start gap-2 mt-3 p-3 rounded-md bg-primary/5 border border-primary/10">
      <Info className="h-3.5 w-3.5 text-primary mt-0.5 shrink-0" />
      <span className="text-xs text-muted-foreground">{text}</span>
    </div>
  );
}

export default function SettingsPage() {
  const { sports: allSports, toggleSport } = useSportsVisibility();
  const [defaultSport, setDefaultSport] = useState('mlb');
  const [landingPage, setLandingPage] = useState('dashboard');
  const [minEdge, setMinEdge] = useState(4);
  const [minConfidence, setMinConfidence] = useState(55);
  const [hidePasses, setHidePasses] = useState(false);
  const [maxBetsPerDay, setMaxBetsPerDay] = useState(8);
  const [bankroll, setBankroll] = useState(5000);
  const [unitType, setUnitType] = useState('percent');
  const [unitSize, setUnitSize] = useState(2);
  const [maxPerBet, setMaxPerBet] = useState(5);
  const [maxDailyExposure, setMaxDailyExposure] = useState(15);
  const [maxPerGame, setMaxPerGame] = useState(8);
  const [kellyFraction, setKellyFraction] = useState(25);
  const [simRuns, setSimRuns] = useState('1000');
  const [volatilitySensitivity, setVolatilitySensitivity] = useState(50);
  const [projectionWeight, setProjectionWeight] = useState(40);
  const [matchupWeight, setMatchupWeight] = useState(25);
  const [formWeight, setFormWeight] = useState(20);
  const [filmWeight, setFilmWeight] = useState(10);
  const [marketPenalty, setMarketPenalty] = useState(5);
  const [collegeVolatility, setCollegeVolatility] = useState(true);
  const [prioritizeBestOdds, setPrioritizeBestOdds] = useState(true);
  const [showAllBooks, setShowAllBooks] = useState(true);
  const [lineMoveSensitivity, setLineMoveSensitivity] = useState(50);
  const [analysisDepth, setAnalysisDepth] = useState('standard');
  const [explanationStyle, setExplanationStyle] = useState('structured');
  const [analysisTone, setAnalysisTone] = useState('conservative');
  const [includeAgainst, setIncludeAgainst] = useState(true);
  const [includeFilm, setIncludeFilm] = useState(true);
  const [autoAnalysis, setAutoAnalysis] = useState(true);
  const [filmAutoAnalyze, setFilmAutoAnalyze] = useState(true);
  const [filmAutoLink, setFilmAutoLink] = useState(true);
  const [tagSensitivity, setTagSensitivity] = useState(60);
  const [clipLevel, setClipLevel] = useState('standard');
  const [oddsRefresh, setOddsRefresh] = useState('5');
  const [simAutoRun, setSimAutoRun] = useState(false);
  const [dailyReport, setDailyReport] = useState(true);
  const [bestBetsAlert, setBestBetsAlert] = useState(true);
  const [lineMoveAlerts, setLineMoveAlerts] = useState(true);
  const [watchlistAlerts, setWatchlistAlerts] = useState(true);

  const suggestedBet = (bankroll * unitSize / 100).toFixed(0);
  const maxBetAmount = (bankroll * maxPerBet / 100).toFixed(0);

  return (
    <div className="space-y-3 sm:space-y-4 max-w-[960px]">
      <div className="mb-4 sm:mb-6">
        <h1 className="text-lg sm:text-2xl font-bold tracking-tight">System Configuration</h1>
        <p className="text-xs sm:text-sm text-muted-foreground mt-1">Control how the platform analyzes, filters, simulates, and recommends.</p>
      </div>

      {/* SECTION 1: Profile & App Behavior */}
      <Section icon={Monitor} title="Profile & App Behavior" description="Control default sport, active seasons, and navigation preferences.">
        <ControlRow label="Default Sport" description="Primary sport shown on login">
          <SelectControl value={defaultSport} onChange={setDefaultSport} options={allSports.filter(s => s.enabled).map(s => ({ value: s.id, label: s.label }))} />
        </ControlRow>
        <ControlRow label="Default Landing Page">
          <SelectControl value={landingPage} onChange={setLandingPage} options={[
            { value: 'dashboard', label: 'Dashboard' },
            { value: 'default-sport', label: 'Default Sport Terminal' },
            { value: 'best-edges', label: 'Highest Edge Plays' },
            { value: 'bet-tracker', label: 'Bet Tracker' },
          ]} />
        </ControlRow>
        <div className="pt-2">
          <span className="text-[10px] sm:text-xs font-semibold text-muted-foreground uppercase tracking-wider">Active Sports</span>
          <p className="text-[10px] text-muted-foreground/60 mt-0.5 mb-2">Toggle sports on or off. Disabled sports won't appear in your sidebar or edge feed.</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2">
            {allSports.map(sport => (
              <button
                key={sport.id}
                onClick={() => toggleSport(sport.id)}
                className={`flex items-center justify-between px-3 py-2.5 rounded-lg border transition-colors ${
                  sport.enabled
                    ? 'border-primary/40 bg-primary/5 hover:bg-primary/10'
                    : 'border-border bg-muted/20 hover:bg-muted/40 opacity-60'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Switch checked={sport.enabled} className="scale-90 pointer-events-none" />
                  <span className="text-xs sm:text-sm font-medium">{sport.label}</span>
                </div>
                <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                  sport.isInSeason
                    ? 'bg-primary/15 text-primary'
                    : 'bg-muted text-muted-foreground'
                }`}>
                  {sport.season}
                </span>
              </button>
            ))}
          </div>
        </div>
      </Section>

      {/* SECTION 2: Betting Preferences */}
      <Section icon={Target} title="Betting Preferences" description="Filter which opportunities surface based on your edge and confidence requirements.">
        <SliderRow label="Minimum Edge %" description="Only show props above this edge threshold" value={minEdge} min={0} max={15} step={0.5} unit="%" onChange={setMinEdge} />
        <SliderRow label="Minimum Confidence" description="Only show props above this score" value={minConfidence} min={0} max={100} step={5} unit="" onChange={setMinConfidence} />
        <div className="py-2 sm:py-2.5 border-b border-border/30">
          <span className="text-[10px] sm:text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 block">Allowed Risk Levels</span>
          <div className="flex flex-wrap gap-2 sm:gap-3">
            {['Low', 'Medium', 'High'].map(r => (
              <label key={r} className="flex items-center gap-2 cursor-pointer">
                <Checkbox defaultChecked={r !== 'High'} />
                <span className="text-xs sm:text-sm">{r}</span>
              </label>
            ))}
          </div>
        </div>
        <ControlRow label="Hide 'Pass' Plays" description="Remove pass-rated props from boards">
          <Switch checked={hidePasses} onCheckedChange={setHidePasses} />
        </ControlRow>
        <div className="py-2 sm:py-2.5 border-b border-border/30">
          <span className="text-[10px] sm:text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 block">Preferred Bet Types</span>
          <div className="flex flex-wrap gap-2 sm:gap-3">
            {['Player Props', 'Team Bets', 'Totals', 'Game Lines'].map(t => (
              <label key={t} className="flex items-center gap-2 cursor-pointer">
                <Checkbox defaultChecked={t === 'Player Props' || t === 'Totals'} />
                <span className="text-xs sm:text-sm whitespace-nowrap">{t}</span>
              </label>
            ))}
          </div>
        </div>
        <SliderRow label="Max Bets Per Day" description="Cap daily bet volume to enforce discipline" value={maxBetsPerDay} min={1} max={20} step={1} unit="" onChange={setMaxBetsPerDay} />
        <ImpactNote text={`Currently filtering to props with ≥${minEdge}% edge and ≥${minConfidence} confidence. ${hidePasses ? 'Pass plays hidden.' : ''}`} />
      </Section>

      {/* SECTION 3: Bankroll & Risk Management */}
      <Section icon={DollarSign} title="Bankroll & Risk Management" description="Control position sizing, exposure limits, and Kelly criterion settings.">
        <ControlRow label="Current Bankroll">
          <div className="flex items-center gap-2">
            <span className="text-sm font-mono font-semibold text-emerald-400 tabular-nums">${bankroll.toLocaleString()}</span>
            <button onClick={() => { const val = prompt('Enter new bankroll amount:', String(bankroll)); if (val && !isNaN(Number(val))) { setBankroll(Number(val)); toast.success('Bankroll updated', { description: `New bankroll: $${Number(val).toLocaleString()}` }); } }} className="text-xs px-2 py-1 rounded bg-muted hover:bg-muted/80 transition-colors">Edit</button>
          </div>
        </ControlRow>
        <ControlRow label="Unit Type">
          <SelectControl value={unitType} onChange={setUnitType} options={[
            { value: 'percent', label: 'Percentage' },
            { value: 'fixed', label: 'Fixed Amount' },
          ]} />
        </ControlRow>
        <SliderRow label="Unit Size" description={`1 unit = $${suggestedBet}`} value={unitSize} min={0.5} max={5} step={0.5} unit="%" onChange={setUnitSize} />
        <SliderRow label="Max % Per Bet" description={`Max single bet = $${maxBetAmount}`} value={maxPerBet} min={1} max={10} step={0.5} unit="%" onChange={setMaxPerBet} />
        <SliderRow label="Max Daily Exposure" description={`Max daily risk = $${(bankroll * maxDailyExposure / 100).toFixed(0)}`} value={maxDailyExposure} min={5} max={30} step={1} unit="%" onChange={setMaxDailyExposure} />
        <SliderRow label="Max Exposure Per Game" value={maxPerGame} min={2} max={15} step={1} unit="%" onChange={setMaxPerGame} />
        <SliderRow label="Kelly Fraction" description="Fraction of full Kelly criterion to use" value={kellyFraction} min={10} max={100} step={5} unit="%" onChange={setKellyFraction} />
        <ImpactNote text={`Suggested bet: $${suggestedBet} per unit · Max bet: $${maxBetAmount} · Kelly @ ${kellyFraction}% fraction · Daily cap: $${(bankroll * maxDailyExposure / 100).toFixed(0)}`} />
      </Section>

      {/* SECTION 4: Model & Simulation */}
      <Section icon={BarChart3} title="Model & Simulation Settings" description="Tune how projections are weighted, simulations run, and confidence is scaled.">
        <ControlRow label="Default Simulation Runs">
          <SelectControl value={simRuns} onChange={setSimRuns} options={[
            { value: '100', label: '100' },
            { value: '500', label: '500' },
            { value: '1000', label: '1,000' },
            { value: '5000', label: '5,000' },
            { value: '10000', label: '10,000' },
          ]} />
        </ControlRow>
        <SliderRow label="Volatility Sensitivity" description="How aggressively to penalize high-variance props" value={volatilitySensitivity} min={0} max={100} step={5} unit="" onChange={setVolatilitySensitivity} />
        <div className="pt-3">
          <span className="text-[10px] sm:text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3 block">Model Weight Distribution</span>
          <SliderRow label="Projection Weight" value={projectionWeight} min={0} max={60} step={5} unit="%" onChange={setProjectionWeight} />
          <SliderRow label="Matchup / Context Weight" value={matchupWeight} min={0} max={40} step={5} unit="%" onChange={setMatchupWeight} />
          <SliderRow label="Recent Form Weight" value={formWeight} min={0} max={40} step={5} unit="%" onChange={setFormWeight} />
          <SliderRow label="Film / Notes Weight" value={filmWeight} min={0} max={30} step={5} unit="%" onChange={setFilmWeight} />
          <SliderRow label="Market Efficiency Penalty" value={marketPenalty} min={0} max={20} step={1} unit="%" onChange={setMarketPenalty} />
          <div className="flex items-center justify-between mt-2 py-2 px-3 rounded-md bg-muted/30 border border-border/50">
            <span className="text-xs text-muted-foreground">Total Weight</span>
            <span className={`text-sm font-mono font-bold tabular-nums ${projectionWeight + matchupWeight + formWeight + filmWeight + marketPenalty === 100 ? 'text-emerald-400' : 'text-amber-400'}`}>
              {projectionWeight + matchupWeight + formWeight + filmWeight + marketPenalty}%
            </span>
          </div>
        </div>
        <ControlRow label="College Volatility Adjustment" description="Apply higher variance scaling to college sports">
          <Switch checked={collegeVolatility} onCheckedChange={setCollegeVolatility} />
        </ControlRow>
      </Section>

      {/* SECTION 5: Sportsbook & Data */}
      <Section icon={Database} title="Sportsbook & Data Settings" description="Configure sportsbook preferences, odds sources, and line movement tracking.">
        <div className="py-2 sm:py-2.5 border-b border-border/30">
          <span className="text-[10px] sm:text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 block">Preferred Sportsbooks</span>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {SPORTSBOOKS.map((book) => (
              <label key={book} className="flex items-center gap-2 px-2 sm:px-3 py-2 sm:py-2.5 rounded-md border border-border bg-muted/20 hover:bg-muted/40 transition-colors cursor-pointer">
                <Checkbox defaultChecked />
                <span className="text-xs sm:text-sm truncate">{book}</span>
              </label>
            ))}
          </div>
        </div>
        <ControlRow label="Prioritize Best Odds" description="Always surface the best available line across books">
          <Switch checked={prioritizeBestOdds} onCheckedChange={setPrioritizeBestOdds} />
        </ControlRow>
        <ControlRow label="Show All Books" description="Display all sportsbook lines or only preferred">
          <Switch checked={showAllBooks} onCheckedChange={setShowAllBooks} />
        </ControlRow>
        <ControlRow label="Region">
          <SelectControl value="us" onChange={() => {}} options={[
            { value: 'us', label: 'United States' },
            { value: 'us-ny', label: 'US — New York' },
            { value: 'us-nj', label: 'US — New Jersey' },
            { value: 'us-il', label: 'US — Illinois' },
            { value: 'us-co', label: 'US — Colorado' },
            { value: 'ca-on', label: 'Canada — Ontario' },
          ]} />
        </ControlRow>
        <SliderRow label="Line Movement Sensitivity" description="Alert threshold for line movement significance" value={lineMoveSensitivity} min={10} max={100} step={5} unit="" onChange={setLineMoveSensitivity} />
        <div className="pt-3 space-y-1">
          <FieldRow label="Odds API Provider" value="the-odds-api" />
          <FieldRow label="Odds API Key" value="api_key_7f3a9x2..." secret />
          <FieldRow label="Status" value="Connected" />
          <button onClick={() => toast.info('Coming in next release', { description: 'API key management will be available once backend settings sync is wired up.' })} className="mt-2 px-4 py-2 text-sm font-medium rounded-md bg-secondary text-secondary-foreground hover:bg-muted transition-colors opacity-60 cursor-not-allowed">Update Odds API</button>
        </div>
      </Section>

      {/* SECTION 6: AI & Analysis */}
      <Section icon={Brain} title="AI & Analysis Settings" description="Control how the AI generates analysis, explanations, and recommendations.">
        <FieldRow label="API Key" value="sk-proj-abc...xyz" secret />
        <FieldRow label="Model" value="gpt-4o" />
        <FieldRow label="Status" value="Connected" />
        <button onClick={() => toast.info('Coming in next release', { description: 'AI API key management will be available once backend settings sync is wired up.' })} className="mb-3 px-4 py-2 text-sm font-medium rounded-md bg-secondary text-secondary-foreground hover:bg-muted transition-colors opacity-60 cursor-not-allowed">Update Key</button>
        <ControlRow label="Analysis Depth" description="Controls detail level of AI analysis">
          <SelectControl value={analysisDepth} onChange={setAnalysisDepth} options={[
            { value: 'quick', label: 'Quick' },
            { value: 'standard', label: 'Standard' },
            { value: 'deep', label: 'Deep' },
          ]} />
        </ControlRow>
        <ControlRow label="Explanation Style">
          <SelectControl value={explanationStyle} onChange={setExplanationStyle} options={[
            { value: 'concise', label: 'Concise' },
            { value: 'structured', label: 'Structured' },
            { value: 'detailed', label: 'Detailed' },
          ]} />
        </ControlRow>
        <ControlRow label="Analysis Tone" description="How aggressively the system frames recommendations">
          <SelectControl value={analysisTone} onChange={setAnalysisTone} options={[
            { value: 'conservative', label: 'Conservative' },
            { value: 'neutral', label: 'Neutral' },
            { value: 'aggressive', label: 'Aggressive' },
          ]} />
        </ControlRow>
        <ControlRow label="Include Reasons Against" description="Show counterarguments for every prop">
          <Switch checked={includeAgainst} onCheckedChange={setIncludeAgainst} />
        </ControlRow>
        <ControlRow label="Include Film Insights" description="Surface film notes in prop analysis">
          <Switch checked={includeFilm} onCheckedChange={setIncludeFilm} />
        </ControlRow>
        <ControlRow label="Auto-Analyze New Props" description="Automatically run analysis when new props appear">
          <Switch checked={autoAnalysis} onCheckedChange={setAutoAnalysis} />
        </ControlRow>
      </Section>

      {/* SECTION 7: Film Room */}
      <Section icon={Film} title="Film Room Settings" description="Configure video processing, tagging, and insight extraction behavior.">
        <ControlRow label="Auto-Analyze Uploads" description="Run AI analysis automatically on new video uploads">
          <Switch checked={filmAutoAnalyze} onCheckedChange={setFilmAutoAnalyze} />
        </ControlRow>
        <SliderRow label="Tag Extraction Sensitivity" description="Higher = more tags extracted, lower = only high-confidence" value={tagSensitivity} min={10} max={100} step={5} unit="" onChange={setTagSensitivity} />
        <ControlRow label="Clip Segmentation Level" description="How finely to break video into clips">
          <SelectControl value={clipLevel} onChange={setClipLevel} options={[
            { value: 'minimal', label: 'Minimal' },
            { value: 'standard', label: 'Standard' },
            { value: 'granular', label: 'Granular' },
          ]} />
        </ControlRow>
        <ControlRow label="Auto-Link Insights to Bets" description="Automatically connect film observations to relevant props">
          <Switch checked={filmAutoLink} onCheckedChange={setFilmAutoLink} />
        </ControlRow>
        <div className="py-2 sm:py-2.5">
          <span className="text-[10px] sm:text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 block">Preferred Insight Types</span>
          <div className="flex flex-wrap gap-2">
            {['Role Changes', 'Injury Limitations', 'Matchup Advantages', 'Scheme Notes', 'Usage Shifts', 'Physical Concerns', 'Tactical Trends'].map(t => (
              <label key={t} className="flex items-center gap-2 px-2 sm:px-3 py-1.5 sm:py-2 rounded-md border border-border bg-muted/20 hover:bg-muted/40 transition-colors cursor-pointer">
                <Checkbox defaultChecked />
                <span className="text-[10px] sm:text-xs font-medium whitespace-nowrap">{t}</span>
              </label>
            ))}
          </div>
        </div>
      </Section>

      {/* SECTION 8: Automation */}
      <Section icon={Zap} title="Automation & Alerts" description="Configure refresh intervals, auto-run simulations, and notification triggers." defaultOpen={false}>
        <ControlRow label="Odds Refresh Interval">
          <SelectControl value={oddsRefresh} onChange={setOddsRefresh} options={[
            { value: '1', label: 'Every 1 min' },
            { value: '5', label: 'Every 5 min' },
            { value: '15', label: 'Every 15 min' },
            { value: '30', label: 'Every 30 min' },
          ]} />
        </ControlRow>
        <ControlRow label="Auto-Run Simulations" description="Re-run sims when lines change significantly">
          <Switch checked={simAutoRun} onCheckedChange={setSimAutoRun} />
        </ControlRow>
        <ControlRow label="Daily Edge Report" description="Generate a summary of top opportunities each morning">
          <Switch checked={dailyReport} onCheckedChange={setDailyReport} />
        </ControlRow>
        <ControlRow label="Edge Threshold Alert" description="Notify when a prop crosses your edge threshold">
          <Switch checked={bestBetsAlert} onCheckedChange={setBestBetsAlert} />
        </ControlRow>
        <ControlRow label="Line Movement Alerts" description="Notify on significant line movement for tracked props">
          <Switch checked={lineMoveAlerts} onCheckedChange={setLineMoveAlerts} />
        </ControlRow>
        <ControlRow label="Watchlist Alerts" description="Notify when watched props hit target lines">
          <Switch checked={watchlistAlerts} onCheckedChange={setWatchlistAlerts} />
        </ControlRow>
        <ImpactNote text="Automation features require backend integration. Settings are saved and will activate when connected." />
      </Section>

      {/* SECTION: Account & Security */}
      <Section icon={Shield} title="Account & Security" description="Single-user private access and session management." defaultOpen={false}>
        <FieldRow label="User" value="admin@silentedge.io" />
        <FieldRow label="Last Login" value="2026-03-21 08:14 AM" />
        <FieldRow label="Session" value="Active" />
        <button onClick={async () => {
          try {
            const { supabase } = await import('@/integrations/supabase/client');
            const { error } = await supabase.auth.resetPasswordForEmail(
              'admin@silentedge.io',
              { redirectTo: `${window.location.origin}/reset-password` }
            );
            if (error) throw error;
            toast.success('Password reset email sent');
          } catch (e: any) {
            toast.error('Failed to send reset email', { description: e?.message });
          }
        }} className="mt-3 px-4 py-2 text-sm font-medium rounded-md bg-destructive text-destructive-foreground hover:bg-destructive/90 transition-colors">Reset Password</button>
      </Section>
    </div>
  );
}
