import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AppLayout } from "@/components/layout/AppLayout";
import { AuthProvider, useAuth } from "@/hooks/use-auth";
import Landing from "./pages/Landing";
import Dashboard from "./pages/Dashboard";
import MLBDashboard from "./pages/MLBDashboard";
import NBADashboard from "./pages/NBADashboard";
import NFLDashboard from "./pages/NFLDashboard";
import NHLDashboard from "./pages/NHLDashboard";
import SoccerDashboard from "./pages/SoccerDashboard";
import PGADashboard from "./pages/PGADashboard";
import NCAAFDashboard from "./pages/NCAAFDashboard";
import NCAABDashboard from "./pages/NCAABDashboard";
import CollegeBaseballDashboard from "./pages/CollegeBaseballDashboard";
import BetTracker from "./pages/BetTracker";
import SimulationLab from "./pages/SimulationLab";
import FilmRoom from "./pages/FilmRoom";
import Analytics from "./pages/Analytics";
import SettingsPage from "./pages/Settings";
import Discipline from "./pages/Discipline";
import Portfolio from "./pages/Portfolio";
import Auth from "./pages/Auth";
import ResetPassword from "./pages/ResetPassword";
import Pricing from "./pages/Pricing";
import Welcome from "./pages/Welcome";
import Edges from "./pages/Edges";
import Tools from "./pages/Tools";
import Terms from "./pages/Terms";
import Privacy from "./pages/Privacy";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

/**
 * Wrapper that checks subscription status.
 * If user is signed in but doesn't have an active subscription,
 * redirect them to /pricing instead of showing the protected page.
 */
function RequireSubscription({ children }: { children: React.ReactNode }) {
  const { subscription } = useAuth();
  const isActive = subscription?.isActive ?? false;

  if (!isActive) {
    return <Navigate to="/pricing" replace />;
  }

  return <>{children}</>;
}

/** Shows Landing page for unauthenticated visitors, full app for signed-in users */
function AuthGatedRoutes() {
  const { user, loading } = useAuth();

  // While checking auth state, show branded loading screen (prevents flash)
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="h-8 w-8 rounded-lg bg-primary/10 border border-primary/30 flex items-center justify-center animate-pulse">
          <span className="text-sm font-bold text-primary">S</span>
        </div>
      </div>
    );
  }

  // ─── Not signed in: public routes only ───
  if (!user) {
    return (
      <Routes>
        <Route path="/auth" element={<Auth />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/pricing" element={<Pricing />} />
        <Route path="/welcome" element={<Welcome />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="/privacy" element={<Privacy />} />
        {/* All other paths → Landing page */}
        <Route path="*" element={<Landing />} />
      </Routes>
    );
  }

  // ─── Signed in: full app with sidebar ───
  return (
    <AppLayout>
      <Routes>
        {/* Always accessible (even without subscription) */}
        <Route path="/auth" element={<Navigate to="/" replace />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/pricing" element={<Pricing />} />
        <Route path="/welcome" element={<Welcome />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="/privacy" element={<Privacy />} />

        {/* Protected — require active subscription */}
        <Route path="/" element={<RequireSubscription><Dashboard /></RequireSubscription>} />
        <Route path="/edges" element={<RequireSubscription><Edges /></RequireSubscription>} />
        <Route path="/mlb" element={<RequireSubscription><MLBDashboard /></RequireSubscription>} />
        <Route path="/nba" element={<RequireSubscription><NBADashboard /></RequireSubscription>} />
        <Route path="/nfl" element={<RequireSubscription><NFLDashboard /></RequireSubscription>} />
        <Route path="/nhl" element={<RequireSubscription><NHLDashboard /></RequireSubscription>} />
        <Route path="/soccer" element={<RequireSubscription><SoccerDashboard /></RequireSubscription>} />
        <Route path="/pga" element={<RequireSubscription><PGADashboard /></RequireSubscription>} />
        <Route path="/college/football" element={<RequireSubscription><NCAAFDashboard /></RequireSubscription>} />
        <Route path="/college/basketball" element={<RequireSubscription><NCAABDashboard /></RequireSubscription>} />
        <Route path="/college/baseball" element={<RequireSubscription><CollegeBaseballDashboard /></RequireSubscription>} />
        <Route path="/tools" element={<RequireSubscription><Tools /></RequireSubscription>} />
        <Route path="/tracker" element={<RequireSubscription><BetTracker /></RequireSubscription>} />
        <Route path="/simulation" element={<RequireSubscription><SimulationLab /></RequireSubscription>} />
        <Route path="/film" element={<RequireSubscription><FilmRoom /></RequireSubscription>} />
        <Route path="/analytics" element={<RequireSubscription><Analytics /></RequireSubscription>} />
        <Route path="/discipline" element={<RequireSubscription><Discipline /></RequireSubscription>} />
        <Route path="/portfolio" element={<RequireSubscription><Portfolio /></RequireSubscription>} />

        {/* 404 */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </AppLayout>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Sonner />
        <BrowserRouter>
          <AuthGatedRoutes />
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
