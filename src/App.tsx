import { useState, useEffect } from 'react';
import { UserProvider, useUser } from './context/UserContext';
import { Navigation } from './components/Navigation';
import { Dashboard } from './screens/Dashboard';
import { Workouts } from './screens/Workouts';
import { Nutrition } from './screens/Nutrition';
import { Progress } from './screens/Progress';
import { Profile } from './screens/Profile';
import { Chat } from './screens/Chat';
import { Login } from './screens/Login';
import { Onboarding } from './screens/Onboarding';

type Screen = 'dashboard' | 'workouts' | 'nutrition' | 'progress' | 'chat' | 'profile';

function AppContent() {
  const { user, loading, refreshUser } = useUser();
  const [currentScreen, setCurrentScreen] = useState<Screen>('dashboard');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(false);

  useEffect(() => {
    if (user && !user.onboarding_completed) {
      setShowOnboarding(true);
    }
  }, [user]);

  const renderScreen = () => {
    switch (currentScreen) {
      case 'dashboard':
        return <Dashboard />;
      case 'workouts':
        return <Workouts />;
      case 'nutrition':
        return <Nutrition />;
      case 'progress':
        return <Progress />;
      case 'chat':
        return <Chat />;
      case 'profile':
        return <Profile />;
      default:
        return <Dashboard />;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-100 via-blue-50 to-cyan-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Login onLogin={refreshUser} />;
  }

  if (showOnboarding) {
    return <Onboarding onComplete={() => setShowOnboarding(false)} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-blue-50 to-cyan-50 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-blue-400/20 to-cyan-400/20 rounded-full blur-3xl animate-pulse-slow" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-gradient-to-tr from-teal-400/20 to-emerald-400/20 rounded-full blur-3xl animate-pulse-slow" style={{ animationDelay: '2s' }} />

      <Navigation
        currentScreen={currentScreen}
        onNavigate={(screen) => setCurrentScreen(screen as Screen)}
        isMobileMenuOpen={isMobileMenuOpen}
        setIsMobileMenuOpen={setIsMobileMenuOpen}
      />
      <main className="relative z-10 pt-20 pb-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        {renderScreen()}
      </main>
    </div>
  );
}

function App() {
  return (
    <UserProvider>
      <AppContent />
    </UserProvider>
  );
}

export default App;
