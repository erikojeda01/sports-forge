import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AppLayout } from "@/components/layout/AppLayout";
import { AuthProvider } from "@/hooks/use-auth";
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
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Sonner />
        <BrowserRouter>
          <AppLayout>
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/auth" element={<Auth />} />
              <Route path="/reset-password" element={<ResetPassword />} />
              <Route path="/mlb" element={<MLBDashboard />} />
              <Route path="/nba" element={<NBADashboard />} />
              <Route path="/nfl" element={<NFLDashboard />} />
              <Route path="/nhl" element={<NHLDashboard />} />
              <Route path="/soccer" element={<SoccerDashboard />} />
              <Route path="/pga" element={<PGADashboard />} />
              <Route path="/college/football" element={<NCAAFDashboard />} />
              <Route path="/college/basketball" element={<NCAABDashboard />} />
              <Route path="/college/baseball" element={<CollegeBaseballDashboard />} />
              <Route path="/tracker" element={<BetTracker />} />
              <Route path="/simulation" element={<SimulationLab />} />
              <Route path="/film" element={<FilmRoom />} />
              <Route path="/analytics" element={<Analytics />} />
              <Route path="/discipline" element={<Discipline />} />
              <Route path="/portfolio" element={<Portfolio />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </AppLayout>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
