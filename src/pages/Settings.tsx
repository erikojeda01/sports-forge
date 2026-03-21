import { useState } from 'react';
import { Eye, EyeOff, Key, Database, Sliders, DollarSign, Monitor, RefreshCw, Shield } from 'lucide-react';
import { SPORTSBOOKS } from '@/lib/types';

function SettingsSection({ icon: Icon, title, description, children }: { icon: React.ElementType; title: string; description: string; children: React.ReactNode }) {
  return (
    <div className="bg-card border border-border rounded-lg p-5">
      <div className="flex items-start gap-3 mb-4">
        <Icon className="h-5 w-5 text-muted-foreground mt-0.5 shrink-0" />
        <div>
          <h2 className="text-sm font-semibold">{title}</h2>
          <p className="text-xs text-muted-foreground mt-0.5">{description}</p>
        </div>
      </div>
      {children}
    </div>
  );
}

function FieldRow({ label, value, secret }: { label: string; value: string; secret?: boolean }) {
  const [show, setShow] = useState(false);
  return (
    <div className="flex items-center justify-between py-2 border-b border-border/50 last:border-0">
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

export default function SettingsPage() {
  return (
    <div className="space-y-6 max-w-[900px]">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
        <p className="text-sm text-muted-foreground mt-1">Configuration and integrations</p>
      </div>

      <SettingsSection icon={Key} title="OpenAI API" description="Connect your OpenAI API key for model projections and analysis.">
        <FieldRow label="API Key" value="sk-proj-abc...xyz" secret />
        <FieldRow label="Model" value="gpt-4o" />
        <FieldRow label="Status" value="Connected" />
        <button className="mt-3 px-4 py-2 text-sm font-medium rounded-md bg-secondary text-secondary-foreground hover:bg-muted transition-colors">Update Key</button>
      </SettingsSection>

      <SettingsSection icon={Database} title="Odds & Data Providers" description="Configure external APIs for odds and sports data.">
        <FieldRow label="Odds API" value="the-odds-api" />
        <FieldRow label="API Key" value="api_key_••••••" secret />
        <FieldRow label="Status" value="Connected" />
        <FieldRow label="Sports Data" value="Not configured" />
        <button className="mt-3 px-4 py-2 text-sm font-medium rounded-md bg-secondary text-secondary-foreground hover:bg-muted transition-colors">Configure APIs</button>
      </SettingsSection>

      <SettingsSection icon={Sliders} title="Sportsbook Preferences" description="Select which sportsbooks to track and compare.">
        <div className="flex flex-wrap gap-2">
          {SPORTSBOOKS.map((book) => (
            <label key={book} className="flex items-center gap-2 px-3 py-2 rounded-md border border-border bg-muted/30 hover:bg-muted transition-colors cursor-pointer">
              <input type="checkbox" defaultChecked className="rounded border-border" />
              <span className="text-sm">{book}</span>
            </label>
          ))}
        </div>
      </SettingsSection>

      <SettingsSection icon={DollarSign} title="Bankroll" description="Set your bankroll and staking preferences.">
        <FieldRow label="Starting Bankroll" value="$5,000" />
        <FieldRow label="Current Bankroll" value="$6,180" />
        <FieldRow label="Default Unit Size" value="2% ($123.60)" />
        <FieldRow label="Max Stake" value="5% ($309.00)" />
      </SettingsSection>

      <SettingsSection icon={Sliders} title="Simulation Defaults" description="Default parameters for Monte Carlo simulations.">
        <FieldRow label="Default Runs" value="1,000" />
        <FieldRow label="Confidence Threshold" value="60" />
        <FieldRow label="Min Edge Threshold" value="4.0%" />
        <FieldRow label="Default Volatility" value="Medium" />
      </SettingsSection>

      <SettingsSection icon={RefreshCw} title="Data Refresh" description="How often the app checks for updated lines and data.">
        <FieldRow label="Line Refresh" value="Every 5 min" />
        <FieldRow label="Projection Refresh" value="Every 15 min" />
        <FieldRow label="Injury Updates" value="Real-time" />
      </SettingsSection>

      <SettingsSection icon={Monitor} title="Display" description="UI preferences.">
        <FieldRow label="Theme" value="Dark" />
        <FieldRow label="Density" value="Compact" />
        <FieldRow label="Default Sport" value="MLB" />
      </SettingsSection>

      <SettingsSection icon={Shield} title="Account & Security" description="Single-user private access.">
        <FieldRow label="User" value="admin@edgelab.local" />
        <FieldRow label="Last Login" value="2026-03-21 08:14 AM" />
        <button className="mt-3 px-4 py-2 text-sm font-medium rounded-md bg-destructive text-destructive-foreground hover:bg-destructive/90 transition-colors">Reset Password</button>
      </SettingsSection>
    </div>
  );
}
