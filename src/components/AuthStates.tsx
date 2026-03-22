import { LogIn, Lock } from 'lucide-react';
import { Link } from 'react-router-dom';

interface Props {
  title?: string;
  message?: string;
}

export function SignedOutState({ title = 'Sign in required', message = 'Sign in to access your personal data, track bets, and view performance history.' }: Props) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center mb-3">
        <Lock className="h-5 w-5 text-primary/60" />
      </div>
      <h3 className="text-sm font-semibold mb-1">{title}</h3>
      <p className="text-[11px] text-muted-foreground max-w-xs mb-4">{message}</p>
      <Link
        to="/auth"
        className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
      >
        <LogIn className="h-3.5 w-3.5" />
        Sign In
      </Link>
    </div>
  );
}

export function NoDataState({ message = 'No data yet. Start placing bets to see your history here.' }: { message?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-10 text-center">
      <p className="text-sm text-muted-foreground">{message}</p>
    </div>
  );
}
