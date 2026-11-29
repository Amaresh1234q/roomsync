import React, { useEffect, Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from '@/stores/authStore';
import { useLenis } from '@/hooks/useLenis';
import { AppLayout } from '@/components/layout';
import { ProtectedRoute } from '@/components/auth';
import { PageLoader } from '@/components/ui';
import { Toaster } from 'sonner';

// Lazy load pages for code splitting
const AuthPage = lazy(() => import('@/pages/auth/AuthPage'));
const OnboardingPage = lazy(() => import('@/pages/onboarding/OnboardingPage'));
const DashboardPage = lazy(() => import('@/pages/dashboard/DashboardPage'));
const DiscoveryPage = lazy(() => import('@/pages/discovery/DiscoveryPage'));
const ConnectionsPage = lazy(() => import('@/pages/connections/ConnectionsPage'));
const MessagingPage = lazy(() => import('@/pages/messaging/MessagingPage'));
const ActivitiesPage = lazy(() => import('@/pages/activities/ActivitiesPage'));
const CommunitiesPage = lazy(() => import('@/pages/communities/CommunitiesPage'));
const NotificationsPage = lazy(() => import('@/pages/notifications/NotificationsPage'));
const ProfilePage = lazy(() => import('@/pages/profile/ProfilePage'));
const SettingsPage = lazy(() => import('@/pages/settings/SettingsPage'));

const AppContent: React.FC = () => {
  const { initialize } = useAuthStore();

  // Initialize Lenis smooth scrolling
  useLenis();

  // Initialize Supabase auth session listener
  useEffect(() => {
    initialize();
  }, [initialize]);

  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        {/* Public Authentication Route */}
        <Route path="/auth" element={<AuthPage />} />

        {/* Focused Profile Setup Wizard (Protected) */}
        <Route
          path="/onboarding"
          element={
            <ProtectedRoute>
              <OnboardingPage />
            </ProtectedRoute>
          }
        />

        {/* Protected App Routes with Layout */}
        <Route
          element={
            <ProtectedRoute>
              <AppLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/discover" element={<DiscoveryPage />} />
          <Route path="/connections" element={<ConnectionsPage />} />
          <Route path="/messages" element={<MessagingPage />} />
          <Route path="/activities" element={<ActivitiesPage />} />
          <Route path="/communities" element={<CommunitiesPage />} />
          <Route path="/notifications" element={<NotificationsPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Route>

        {/* Default route */}
        <Route path="/" element={<Navigate to="/auth" replace />} />
        <Route path="*" element={<Navigate to="/auth" replace />} />
      </Routes>
    </Suspense>
  );
};

const App: React.FC = () => {
  return (
    <BrowserRouter>
      <AppContent />
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#0b0b09',
            border: '1px solid rgba(245, 239, 226, 0.18)',
            color: '#f5efe2',
            fontFamily: 'Manrope, system-ui, sans-serif',
            fontSize: '13px',
            boxShadow: '0 14px 35px rgba(0, 0, 0, 0.7)',
          },
        }}
      />
    </BrowserRouter>
  );
};

export default App;
