import { useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { LoginForm } from './components/LoginForm';
import { RegisterForm } from './components/RegisterForm';
import { VerificationForm } from './components/VerificationForm';
import { Dashboard } from './components/Dashboard';
import { HomeView } from './components/HomeView';
import { GeneSearchView } from './components/GeneSearch';
import { UploadView } from './components/UploadView';
import { FilesView } from './components/FilesView';
import { ProfileView } from './components/ProfileView';

// Tipos para las vistas
type View = 'login' | 'register' | 'verification' | 'home' | 'search' | 'upload' | 'files' | 'profile' | 'settings';

function AuthenticatedApp() {
  const [currentView, setCurrentView] = useState<View>('home');

  const renderView = () => {
    switch (currentView) {
      case 'home':
        return <HomeView onViewChange={(view) => setCurrentView(view as View)} />;
      case 'search':
        return <GeneSearchView />;
      case 'upload':
        return <UploadView />;
      case 'files':
        return <FilesView onViewChange={(view) => setCurrentView(view as View)} />;
      case 'profile':
        return <ProfileView />;
      case 'settings':
        return (
          <div className="max-w-4xl mx-auto space-y-8">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Configuración</h1>
              <p className="mt-1 text-sm text-gray-600">
                Personaliza tu experiencia en VitiGenLabs
              </p>
            </div>
            <div className="bg-white shadow rounded-lg p-6">
              <p className="text-gray-600">Configuraciones disponibles próximamente...</p>
            </div>
          </div>
        );
      default:
        return <HomeView onViewChange={(view) => setCurrentView(view as View)} />;
    }
  };

  return (
    <Dashboard 
      currentView={currentView} 
      onViewChange={(view) => setCurrentView(view as View)}
    >
      {renderView()}
    </Dashboard>
  );
}

function UnauthenticatedApp() {
  const [currentView, setCurrentView] = useState<'login' | 'register' | 'verification'>('login');
  const [verificationEmail, setVerificationEmail] = useState('');
  const { state } = useAuth();

  // Si el usuario está autenticado pero no verificado, mostrar verificación
  if (state.isAuthenticated && !state.isVerified) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <VerificationForm
          email={verificationEmail || state.user?.email || ''}
          onVerificationSuccess={() => {
            // La verificación será manejada por el contexto
          }}
          onBackToLogin={() => {
            setCurrentView('login');
            setVerificationEmail('');
          }}
        />
      </div>
    );
  }

  const renderAuthView = () => {
    switch (currentView) {
      case 'register':
        return (
          <RegisterForm
            onBackToLogin={() => setCurrentView('login')}
            onRegisterSuccess={(email) => {
              setVerificationEmail(email);
              setCurrentView('verification');
            }}
          />
        );
      case 'verification':
        return (
          <VerificationForm
            email={verificationEmail}
            onVerificationSuccess={() => {
              setCurrentView('login');
              setVerificationEmail('');
            }}
            onBackToLogin={() => {
              setCurrentView('login');
              setVerificationEmail('');
            }}
          />
        );
      case 'login':
      default:
        return (
          <LoginForm
            onRegisterClick={() => setCurrentView('register')}
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {renderAuthView()}
        
        {/* Footer */}
        <div className="mt-8 text-center">
          <p className="text-sm text-gray-600">
            VitiGenLabs - Análisis Genético de Variedades de Uva
          </p>
          <p className="text-xs text-gray-500 mt-1">
            Versión 1.0.0
          </p>
        </div>
      </div>
    </div>
  );
}

function AppContent() {
  const { state } = useAuth();
  
  // Mostrar loading mientras se verifica el token
  if (state.isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Cargando VitiGenLabs...</p>
        </div>
      </div>
    );
  }

  // Si está autenticado y verificado, mostrar la aplicación principal
  if (state.isAuthenticated && state.isVerified) {
    return <AuthenticatedApp />;
  }

  // Si no está autenticado o no está verificado, mostrar login/verificación
  return <UnauthenticatedApp />;
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
