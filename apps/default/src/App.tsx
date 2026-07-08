import * as React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'sonner';
import { GenesisAuth } from '@/lib/genesis-auth';
import { useAuth } from 'react-oidc-context';
import { LogIn, Loader2 } from 'lucide-react';
import LandingPage from './pages/LandingPage';
import RegistrationWizard from './pages/RegistrationWizard';
import CustomerPortal from './pages/CustomerPortal';
import AdminDashboard from './pages/AdminDashboard';
import OneClickDemo from './pages/OneClickDemo';

function AuthGate({ children }: { children: React.ReactNode }) {
  const auth = useAuth();

  if (auth.isLoading) {
    return (
      <div className="min-h-screen bg-[#0E0E0E] flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 text-[#3B5998] animate-spin mx-auto mb-4" />
          <p className="text-[#A3A6AD]">Loading your session...</p>
        </div>
      </div>
    );
  }

  if (auth.error) {
    return (
      <div className="min-h-screen bg-[#0E0E0E] flex items-center justify-center">
        <div className="text-center max-w-md p-8">
          <p className="text-red-400 mb-4">Authentication error. Please try again.</p>
          <button
            onClick={() => auth.signinRedirect()}
            className="px-6 py-3 bg-[#3B5998] text-white rounded-lg font-bold hover:bg-[#2a4470] transition-colors"
          >
            Retry Sign In
          </button>
        </div>
      </div>
    );
  }

  if (!auth.isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#0E0E0E] flex items-center justify-center">
        <div className="text-center max-w-md p-8">
          <img
            src="https://iili.io/Ksf7hdu.png"
            alt="Bioniq Logo"
            className="h-12 mx-auto mb-6"
          />
          <h1 className="text-2xl font-bold text-white mb-2">Welcome to Bioniq</h1>
          <p className="text-[#A3A6AD] mb-8">Sign in to manage your services and account.</p>
          <button
            onClick={() => auth.signinRedirect()}
            className="inline-flex items-center gap-2 px-6 py-3 bg-[#52AD20] text-white rounded-lg font-bold hover:bg-[#3d8018] transition-colors"
          >
            <LogIn className="w-5 h-5" />
            Sign In
          </button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

const App: React.FC = function () {
  return (
    <BrowserRouter>
      <GenesisAuth>
        <div className="min-h-screen bg-white">
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/register" element={<RegistrationWizard />} />
            <Route
              path="/portal"
              element={
                <AuthGate>
                  <CustomerPortal />
                </AuthGate>
              }
            />
            <Route
              path="/admin"
              element={
                <AuthGate>
                  <AdminDashboard />
                </AuthGate>
              }
            />
            <Route
              path="/oneclick"
              element={
                <AuthGate>
                  <OneClickDemo />
                </AuthGate>
              }
            />
          </Routes>
          <Toaster theme="light" position="bottom-right" />
        </div>
      </GenesisAuth>
    </BrowserRouter>
  );
};

export default App;
