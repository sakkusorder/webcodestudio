import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Home } from './pages/Home';
import { AdminVerification } from './pages/AdminVerification';
import { AdminDashboard } from './pages/AdminDashboard';
import { LegalPage } from './pages/LegalPage';
import { NotFound } from './pages/NotFound';
import { isAdminAuthenticated, subscribeAdminAuth } from './data/projectsStore';

const ProtectedAdminRoute = ({ children }: { children: React.ReactNode }) => {
  const [authenticated, setAuthenticated] = useState(() => isAdminAuthenticated());

  useEffect(() => {
    setAuthenticated(isAdminAuthenticated());
    return subscribeAdminAuth(() => {
      setAuthenticated(isAdminAuthenticated());
    });
  }, []);

  if (!authenticated) {
    return <AdminVerification />;
  }
  return <>{children}</>;
};

interface AppErrorBoundaryProps {
  children: React.ReactNode;
}

interface AppErrorBoundaryState {
  hasError: boolean;
}

class AppErrorBoundary extends React.Component<
  AppErrorBoundaryProps,
  AppErrorBoundaryState
> {
  declare props: Readonly<AppErrorBoundaryProps>;
  declare state: AppErrorBoundaryState;

  constructor(props: AppErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  componentDidCatch(error: unknown) {
    console.error('App render error:', error);
    try {
      localStorage.removeItem('wcs_showcase_projects_v2');
      localStorage.removeItem('wcs_hero_sliders_v2');
      localStorage.removeItem('wcs_site_settings_v2');
    } catch {
      // ignore storage errors
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F0F5FF] text-[#061B59] flex items-center justify-center p-6 text-center">
          <div className="max-w-sm w-full bg-white rounded-3xl p-6 shadow-xl border border-blue-100 space-y-4">
            <h2 className="text-lg font-black">পেজটি লোড করতে সমস্যা হয়েছে</h2>
            <p className="text-xs text-slate-600">ক্যাশ রিসেট করা হয়েছে। নিচের বাটনে চাপ দিয়ে পেজটি পুনরায় লোড করুন।</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="w-full bg-[#0755F5] hover:bg-[#0644cc] text-white font-bold py-2.5 px-4 rounded-xl text-sm cursor-pointer"
            >
              পুনরায় লোড করুন
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function App() {
  return (
    <AppErrorBoundary>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/privacy" element={<LegalPage type="privacy" />} />
          <Route path="/terms" element={<LegalPage type="terms" />} />
          <Route path="/wcs-admin-verify" element={<AdminVerification />} />
          <Route
            path="/admin/*"
            element={
              <ProtectedAdminRoute>
                <AdminDashboard />
              </ProtectedAdminRoute>
            }
          />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </AppErrorBoundary>
  );
}

export default App;
