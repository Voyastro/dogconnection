import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import HomePage from './components/HomePage';
import TrainersPage from './components/TrainersPage';
import ModulesPage from './components/ModulesPage';
import CheckoutModal from './components/CheckoutModal';
import SuccessModal from './components/SuccessModal';
import LoginModal from './components/LoginModal';
import DashboardPage from './components/DashboardPage';
import AdminPage from './components/AdminPage';
import AdminLoginPage from './components/AdminLoginPage';
import AdminSetup from './components/AdminSetup';
import TwoFactorSetup from './components/TwoFactorSetup';
import LegalPage from './components/LegalPage';
import Footer from './components/Footer';
import type { TrainingModule } from './lib/supabase';
import { supabase } from './lib/supabase';

function AppContent() {
  const navigate = useNavigate();
  const location = useLocation();
  const [selectedModule, setSelectedModule] = useState<TrainingModule | null>(null);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userRole, setUserRole] = useState<'user' | 'admin'>('user');
  const [show2FASetup, setShow2FASetup] = useState(false);
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    const init = async () => {
      await checkAuth();
      setInitializing(false);
    };
    init();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_OUT') {
        setIsAuthenticated(false);
        setUserRole('user');
        navigate('/');
      } else if (event === 'SIGNED_IN' && session) {
        setIsAuthenticated(true);
        const role = await getUserRole(session.user.id);
        setUserRole(role);
        navigate(role === 'admin' ? '/admin' : '/dashboard');
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const checkAuth = async () => {
    const authTimeout = setTimeout(() => {
      console.warn('Auth check timeout, continuing without auth');
      setIsAuthenticated(false);
      setInitializing(false);
    }, 5000);

    try {
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();

      clearTimeout(authTimeout);

      if (sessionError) {
        console.warn('Session error:', sessionError);
        setIsAuthenticated(false);
        return;
      }

      setIsAuthenticated(!!session);
      if (session) {
        const role = await getUserRole(session.user.id);
        setUserRole(role);

        if (role === 'admin') {
          try {
            const { data: factors } = await supabase.auth.mfa.listFactors();
            const hasVerifiedTotp = factors?.totp?.some(f => f.status === 'verified');

            if (!hasVerifiedTotp) {
              setShow2FASetup(true);
              return;
            }

            const currentPath = location.pathname;
            if (currentPath !== '/admin' && currentPath !== '/admin-login' && currentPath !== '/admin-setup') {
              navigate('/admin');
            }
          } catch (mfaError) {
            console.warn('MFA check error:', mfaError);
          }
        } else if (role === 'user') {
          const currentPath = location.pathname;
          if (currentPath !== '/dashboard' && currentPath !== '/' && currentPath !== '/trainers' && currentPath !== '/modules' && currentPath !== '/cgv' && currentPath !== '/privacy') {
            navigate('/dashboard');
          }
        }
      }
    } catch (error) {
      clearTimeout(authTimeout);
      console.error('Erreur checkAuth:', error);
      setIsAuthenticated(false);
    }
  };

  const getUserRole = async (userId: string): Promise<'user' | 'admin'> => {
    try {
      const { data, error } = await supabase
        .from('user_profiles')
        .select('role')
        .eq('user_id', userId)
        .maybeSingle();

      if (error) {
        console.error('Error fetching role:', error);
        return 'user';
      }

      return data?.role || 'user';
    } catch (error) {
      console.error('Erreur getUserRole:', error);
      return 'user';
    }
  };

  const handleCheckout = (module: TrainingModule) => {
    setSelectedModule(module);
  };

  const handleCheckoutSuccess = () => {
    setSelectedModule(null);
    setShowSuccess(true);
    checkAuth();
  };

  const handleCloseSuccess = () => {
    setShowSuccess(false);
    navigate('/dashboard');
  };

  const handleLoginSuccess = async () => {
    setShowLogin(false);

    const { data: { session } } = await supabase.auth.getSession();
    if (session) {
      const role = await getUserRole(session.user.id);
      setUserRole(role);
      setIsAuthenticated(true);

      if (role === 'admin') {
        const { data: factors } = await supabase.auth.mfa.listFactors();
        const hasVerifiedTotp = factors?.totp?.some(f => f.status === 'verified');
        if (!hasVerifiedTotp) {
          setShow2FASetup(true);
        } else {
          navigate('/admin');
        }
      } else {
        navigate('/dashboard');
      }
    }
  };

  const handle2FAComplete = () => {
    setShow2FASetup(false);
    navigate('/admin');
  };

  const handle2FASkip = () => {
    setShow2FASetup(false);
    navigate('/admin');
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setIsAuthenticated(false);
    setUserRole('user');
    setShow2FASetup(false);
    navigate('/');
  };

  const showNavbarAndFooter = location.pathname !== '/admin-login' && location.pathname !== '/admin-setup' && !show2FASetup;

  if (initializing) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mb-4"></div>
          <p className="text-gray-600">Chargement...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white flex flex-col">
      {showNavbarAndFooter && (
        <Navbar
          currentPage={location.pathname.slice(1) || 'home'}
          onNavigate={(page) => navigate(`/${page === 'home' ? '' : page}`)}
          isAuthenticated={isAuthenticated}
          onLoginClick={() => setShowLogin(true)}
        />
      )}

      <div className="flex-1">
        {show2FASetup ? (
          <TwoFactorSetup
            onComplete={handle2FAComplete}
            onSkip={handle2FASkip}
          />
        ) : (
          <Routes>
            <Route path="/" element={<HomePage onNavigate={(page) => navigate(`/${page}`)} />} />
            <Route path="/trainers" element={<TrainersPage />} />
            <Route path="/modules" element={<ModulesPage onCheckout={handleCheckout} />} />
            <Route path="/cgv" element={<LegalPage pageType="cgv" onBack={() => navigate('/')} />} />
            <Route path="/privacy" element={<LegalPage pageType="privacy" onBack={() => navigate('/')} />} />
            <Route
              path="/dashboard"
              element={isAuthenticated ? <DashboardPage onLogout={handleLogout} /> : <Navigate to="/" />}
            />
            <Route
              path="/admin"
              element={isAuthenticated && userRole === 'admin' ? <AdminPage onLogout={handleLogout} /> : <Navigate to="/admin-login" />}
            />
            <Route
              path="/admin-setup"
              element={<AdminSetup onComplete={() => navigate('/admin-login')} />}
            />
            <Route
              path="/admin-login"
              element={<AdminLoginPage onBack={() => navigate('/')} onSuccess={handleLoginSuccess} />}
            />
          </Routes>
        )}
      </div>

      {showNavbarAndFooter && <Footer onNavigate={(page) => navigate(`/${page}`)} />}

      {selectedModule && (
        <CheckoutModal
          module={selectedModule}
          onClose={() => setSelectedModule(null)}
          onSuccess={handleCheckoutSuccess}
        />
      )}

      {showSuccess && <SuccessModal onClose={handleCloseSuccess} />}
      {showLogin && <LoginModal onClose={() => setShowLogin(false)} onSuccess={handleLoginSuccess} />}
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

export default App;
