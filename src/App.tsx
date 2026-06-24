import { useState, useEffect } from 'react';
import { useFinanceStore } from './store/useFinanceStore';
import { LandingPage } from './components/LandingPage';
import { Login } from './components/Login';
import { Register } from './components/Register';
import { ForgotPassword } from './components/ForgotPassword';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';

// Views
import { Dashboard } from './views/Dashboard';
import { Transactions } from './views/Transactions';
import { Analytics } from './views/Analytics';
import { Budgets } from './views/Budgets';
import { Goals } from './views/Goals';
import { Challenges } from './views/Challenges';
import { Insights } from './views/Insights';
import { Reports } from './views/Reports';
import { Settings } from './views/Settings';
import { Profile } from './views/Profile';

function App() {
  const isAuthenticated = useFinanceStore((state) => state.isAuthenticated);
  const currentView = useFinanceStore((state) => state.currentView);
  const theme = useFinanceStore((state) => state.theme);

  // Auth screen selector ('landing' | 'login' | 'register' | 'forgot')
  const [authScreen, setAuthScreen] = useState<'landing' | 'login' | 'register' | 'forgot'>('landing');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Initialize theme class
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  // If not authenticated, render auth/landing flow
  if (!isAuthenticated) {
    switch (authScreen) {
      case 'login':
        return (
          <Login 
            onRegisterClick={() => setAuthScreen('register')} 
            onForgotClick={() => setAuthScreen('forgot')} 
          />
        );
      case 'register':
        return (
          <Register 
            onLoginClick={() => setAuthScreen('login')} 
          />
        );
      case 'forgot':
        return (
          <ForgotPassword 
            onBackToLogin={() => setAuthScreen('login')} 
          />
        );
      case 'landing':
      default:
        return (
          <LandingPage 
            onGetStarted={() => setAuthScreen('register')} 
            onLogin={() => setAuthScreen('login')} 
          />
        );
    }
  }

  // Render active dashboard view
  const renderActiveView = () => {
    switch (currentView) {
      case 'transactions':
        return <Transactions />;
      case 'analytics':
        return <Analytics />;
      case 'budgets':
        return <Budgets />;
      case 'goals':
        return <Goals />;
      case 'challenges':
        return <Challenges />;
      case 'insights':
        return <Insights />;
      case 'reports':
        return <Reports />;
      case 'settings':
        return <Settings />;
      case 'profile':
        return <Profile />;
      case 'dashboard':
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 flex transition-colors duration-200">
      
      {/* Sidebar Navigation */}
      <Sidebar isOpen={sidebarOpen} setIsOpen={setSidebarOpen} />

      {/* Main Shell Content Area */}
      <div className="flex-1 flex flex-col md:pl-64">
        
        {/* Sticky top header panel */}
        <Header onMenuOpen={() => setSidebarOpen(true)} />

        {/* Content wrapper */}
        <main className="flex-1 p-6 overflow-y-auto max-w-6xl w-full mx-auto">
          {renderActiveView()}
        </main>
      </div>
    </div>
  );
}

export default App;
