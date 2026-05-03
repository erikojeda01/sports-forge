/**
 * Circular EV% gauge — inspired by the Silent Edge mockup.
 * Shows a progress ring with the EV score in the center.
 */

interface EVGaugeProps {
  value: number;       // EV% value (e.g. 7.2)
  size?: number;       // Diameter in px (default 64)
  strokeWidth?: number;
}

export function EVGauge({ value, size = 64, strokeWidth = 4 }: EVGaugeProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  // Clamp value 0-15 for the ring (15% edge = full ring)
  const pct = Math.min(Math.max(value, 0), 15) / 15;
  const offset = circumference * (1 - pct);

  // Color based on value
  const color = value >= 6 ? 'hsl(160, 50%, 42%)' : value >= 3 ? 'hsl(160, 35%, 38%)' : 'hsl(220, 8%, 40%)';
  const bgColor = value >= 6 ? 'hsl(160, 50%, 42%, 0.15)' : value >= 3 ? 'hsl(160, 35%, 38%, 0.12)' : 'hsl(220, 8%, 40%, 0.1)';

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        {/* Background ring */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={bgColor}
          strokeWidth={strokeWidth}
        />
        {/* Progress ring */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-700 ease-out"
        />
      </svg>
      {/* Center text */}
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-black tabular-nums leading-none" style={{ fontSize: size * 0.32, color }}>
          {value.toFixed(1)}
        </span>
        <span className="text-muted-foreground font-semibold uppercase tracking-wider" style={{ fontSize: size * 0.14 }}>
          EV%
        </span>
      </div>
    </div>
  );
}
