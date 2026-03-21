import { ReactNode } from 'react';

interface HelpTipProps {
  term: keyof typeof HELP_CONTENT;
  className?: string;
}

const HELP_CONTENT = {
  edge: {
    title: 'Edge %',
    lines: [
      'Edge is the difference between the model\'s predicted probability and the sportsbook\'s implied probability.',
      'If the model believes an outcome happens more often than the odds suggest, the difference is your edge.',
    ],
    example: 'If the model says 60% and the odds imply 52%, the edge is +8%.',
    footer: 'Positive edge means long-term value, not guaranteed short-term results.',
  },
  confidence: {
    title: 'Confidence',
    lines: [
      'Confidence reflects how reliable the model\'s projection is.',
      'It combines factors like:',
    ],
    bullets: [
      'Consistency of results',
      'Matchup quality',
      'Stability of role or usage',
      'Simulation agreement',
      'Supporting context like film or trends',
    ],
    footer: 'Higher confidence means the edge is more trustworthy, not that the bet is guaranteed.',
  },
  risk: {
    title: 'Risk Level',
    lines: ['Risk measures how volatile or uncertain the outcome is.'],
    bullets: [
      'Low — stable role, consistent performance',
      'Medium — some variability or matchup concerns',
      'High — unpredictable usage, high variance, or uncertain conditions',
    ],
    footer: 'Higher risk means outcomes are less predictable, even with a positive edge.',
  },
  signal: {
    title: 'Signal',
    lines: ['Signal is the system\'s recommendation level based on edge, confidence, and risk.'],
    bullets: [
      'Strong Play — high edge + high confidence',
      'Lean — moderate edge or some uncertainty',
      'Pass — no clear advantage or too much risk',
    ],
    footer: 'Signals help prioritize decisions but should always be reviewed with context.',
  },
  projection: {
    title: 'Model Projection',
    lines: [
      'The model projection is the expected outcome based on statistical inputs, trends, and adjustments.',
      'This is the system\'s estimate of what should happen, not what will happen with certainty.',
    ],
  },
  impliedProbability: {
    title: 'Implied Probability',
    lines: [
      'Implied probability is the probability suggested by the sportsbook odds.',
      'It represents what the market believes the outcome chance is.',
      'Comparing this to the model probability helps identify value.',
    ],
  },
  simulation: {
    title: 'Simulation Results',
    lines: ['Simulation runs the scenario multiple times (often 1000+) to estimate how often a result occurs.'],
    bullets: [
      'Average outcome',
      'Hit rate (probability of winning)',
      'Range of outcomes',
    ],
    footer: 'Simulations help measure probability and volatility more realistically.',
  },
  volatility: {
    title: 'Volatility',
    lines: [
      'Volatility measures how wide the range of possible outcomes is.',
      'Higher volatility means results can vary more from game to game.',
      'Lower volatility means outcomes are more stable and predictable.',
    ],
  },
  clv: {
    title: 'CLV (Closing Line Value)',
    lines: [
      'CLV measures how your bet compares to the final closing line.',
      'If your bet has better odds than the closing line, that is positive CLV.',
      'Positive CLV is one of the strongest indicators of long-term success.',
    ],
  },
  roi: {
    title: 'ROI',
    lines: [
      'ROI (Return on Investment) measures how much profit is made relative to total money wagered.',
      'It shows long-term performance, not short-term results.',
    ],
  },
  bankroll: {
    title: 'Bankroll',
    lines: [
      'Bankroll is the total amount of money allocated for betting.',
      'Proper bankroll management helps reduce risk and maintain consistency over time.',
    ],
  },
  unitSize: {
    title: 'Unit Size',
    lines: [
      'A unit is a standard bet size based on your bankroll.',
      'Using consistent units helps manage risk and compare performance accurately.',
    ],
  },
  lineMovement: {
    title: 'Line Movement',
    lines: ['Line movement shows how odds or betting lines change over time.'],
    bullets: [
      'Market sentiment',
      'Sharp money',
      'New information (injuries, weather, etc.)',
    ],
    footer: 'Tracking movement helps identify value and timing.',
  },
  filmInsight: {
    title: 'Film Insight Tags',
    lines: ['Film insights are observations from video analysis that stats may not capture.'],
    bullets: [
      'Role changes',
      'Fatigue',
      'Matchup advantages',
      'Defensive weaknesses',
    ],
    footer: 'These provide qualitative context to support or challenge model predictions.',
  },
  portfolioExposure: {
    title: 'Portfolio Exposure',
    lines: [
      'Shows where your money is allocated across active bets.',
      'Helps identify concentration risk and correlated positions that could amplify losses.',
    ],
    footer: 'Balanced exposure reduces the chance of a single bad outcome wiping out your session.',
  },
} as const;

export type HelpTerm = keyof typeof HELP_CONTENT;

export function HelpTip({ term, className = '' }: HelpTipProps) {
  const content = HELP_CONTENT[term];

  return (
    <div className={`group/help relative inline-flex ${className}`}>
      <div className="flex items-center justify-center h-4 w-4 rounded-full border border-border/60 hover:border-muted-foreground/50 cursor-help transition-colors">
        <span className="text-[9px] font-bold text-muted-foreground leading-none">?</span>
      </div>
      <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 z-50 w-72 rounded-lg border border-border bg-popover p-3.5 text-xs text-popover-foreground shadow-xl opacity-0 pointer-events-none group-hover/help:opacity-100 group-hover/help:pointer-events-auto transition-opacity duration-150">
        <p className="font-semibold text-foreground mb-1.5">{content.title}</p>
        {content.lines.map((line, i) => (
          <p key={i} className="text-muted-foreground leading-relaxed mb-1.5">{line}</p>
        ))}
        {'bullets' in content && content.bullets && (
          <ul className="space-y-0.5 mb-1.5 ml-2.5">
            {content.bullets.map((b, i) => (
              <li key={i} className="text-muted-foreground leading-relaxed flex items-start gap-1.5">
                <span className="text-muted-foreground/50 mt-[5px] text-[6px]">●</span>
                <span>{b}</span>
              </li>
            ))}
          </ul>
        )}
        {'example' in content && content.example && (
          <div className="bg-muted/40 rounded-md px-2.5 py-1.5 mb-1.5">
            <p className="text-[9px] text-muted-foreground uppercase tracking-wider mb-0.5">Example</p>
            <p className="text-foreground leading-relaxed">{content.example}</p>
          </div>
        )}
        {'footer' in content && content.footer && (
          <p className="text-muted-foreground/70 leading-relaxed text-[11px]">{content.footer}</p>
        )}
      </div>
    </div>
  );
}
