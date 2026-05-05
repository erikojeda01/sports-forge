import { useState } from 'react';
import { SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import { AppSidebar } from './AppSidebar';
import { MobileBottomNav } from './MobileBottomNav';
import { FeedbackModal } from './FeedbackModal';
import { useIsMobile } from '@/hooks/use-mobile';
import { HelpCircle } from 'lucide-react';

function MobileHeader() {
  const [showFeedback, setShowFeedback] = useState(false);
  return (
    <>
      <header className="h-12 flex items-center justify-between px-4 shrink-0 bg-background/95 backdrop-blur-md sticky top-0 z-30 border-b border-border/50">
        <div className="flex items-center gap-2">
          <div className="h-7 w-7 rounded-lg bg-primary/10 border border-primary/30 flex items-center justify-center">
            <span className="text-xs font-bold text-primary">S</span>
          </div>
          <span className="text-sm font-semibold tracking-tight">Silent Edge</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] text-muted-foreground tabular-nums">
            {new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
          </span>
          <button
            onClick={() => setShowFeedback(true)}
            className="h-7 w-7 rounded-full bg-primary/10 border border-primary/30 flex items-center justify-center hover:bg-primary/20 transition-colors"
            title="Send Feedback"
          >
            <HelpCircle className="h-3.5 w-3.5 text-primary" />
          </button>
        </div>
      </header>
      {showFeedback && <FeedbackModal onClose={() => setShowFeedback(false)} />}
    </>
  );
}

function DesktopHeader() {
  const [showFeedback, setShowFeedback] = useState(false);
  return (
    <>
      <header className="h-12 flex items-center justify-between border-b border-border px-4 shrink-0 bg-background/80 backdrop-blur-sm sticky top-0 z-30">
        <div className="flex items-center">
          <SidebarTrigger className="mr-4 h-7 w-7" />
          <span className="text-xs text-muted-foreground tabular-nums">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' })}
          </span>
        </div>
        <button
          onClick={() => setShowFeedback(true)}
          className="h-7 w-7 rounded-full bg-primary/10 border border-primary/30 flex items-center justify-center hover:bg-primary/20 transition-colors"
          title="Send Feedback"
        >
          <HelpCircle className="h-3.5 w-3.5 text-primary" />
        </button>
      </header>
      {showFeedback && <FeedbackModal onClose={() => setShowFeedback(false)} />}
    </>
  );
}

export function AppLayout({ children }: { children: React.ReactNode }) {
  const isMobile = useIsMobile();

  if (isMobile) {
    return (
      <div className="min-h-screen flex flex-col w-full">
        <MobileHeader />
        <main className="flex-1 overflow-auto p-3 pb-28">
          {children}
        </main>
        <MobileBottomNav />
      </div>
    );
  }

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <AppSidebar />
        <div className="flex-1 flex flex-col min-w-0">
          <DesktopHeader />
          <main className="flex-1 overflow-auto p-4 md:p-6">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
