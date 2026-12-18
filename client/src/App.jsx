import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { SweetyProvider, useSweety } from './context/SweetyContext';
import { AppLayout } from './layouts/AppLayout';
import { LoginPage } from './pages/LoginPage';
import { SignupPage } from './pages/SignupPage';
import { DashboardPage } from './pages/DashboardPage';
import { ReadingsPage } from './pages/ReadingsPage';
import { ReadingFormPage } from './pages/ReadingFormPage';
import { ReportsPage } from './pages/ReportsPage';

function RequireAuth({ children }) {
  const { user } = useSweety();
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />

      <Route
        element={
          <RequireAuth>
            <AppLayout />
          </RequireAuth>
        }
      >
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/readings" element={<ReadingsPage />} />
        <Route path="/readings/new" element={<ReadingFormPage />} />
        <Route path="/readings/:id/edit" element={<ReadingFormPage />} />
        <Route path="/reports" element={<ReportsPage />} />
      </Route>

      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <SweetyProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </SweetyProvider>
  );
}
