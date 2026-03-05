import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AssociationProvider } from "@/contexts/AssociationContext";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { AppLayout } from "@/components/AppLayout";
import HomePage from "./pages/HomePage";
import MembresPage from "./pages/MembresPage";
import TontinesPage from "./pages/TontinesPage";
import BanquesFinancesPage from "./pages/BanquesFinancesPage";
import SeancesPage from "./pages/SeancesPage";
import ProfilPage from "./pages/ProfilPage";
import ParametresPage from "./pages/ParametresPage";
import DocumentsPage from "./pages/DocumentsPage";
import NouvellesFamillePage from "./pages/NouvellesFamillePage";
import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/LoginPage";
import CreateAssociationPage from "./pages/CreateAssociationPage";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const AssociationApp = () => {
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <LoginPage />;
  }

  return (
    <AppLayout>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="membres" element={<MembresPage />} />
        <Route path="tontines" element={<TontinesPage />} />
        <Route path="banques" element={<BanquesFinancesPage />} />
        <Route path="seances" element={<SeancesPage />} />
        <Route path="profil" element={<ProfilPage />} />
        <Route path="parametres" element={<ParametresPage />} />
        <Route path="documents" element={<DocumentsPage />} />
        <Route path="nouvelles-famille" element={<NouvellesFamillePage />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </AppLayout>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AssociationProvider>
          <AuthProvider>
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/create" element={<CreateAssociationPage />} />
              <Route path="/a/:identifier/*" element={<AssociationApp />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </AuthProvider>
        </AssociationProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
