import { lazy, Suspense } from 'react';
const AuditPage = lazy(() => import('./pages/staff/AuditPage').then(m => ({default:m.AuditPage})));
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { VisioProvider } from './context/VisioContext';
import { PublicLayout } from './layouts/PublicLayout';
import { StaffLayout } from './layouts/StaffLayout';
import { AboutPage } from './pages/public/AboutPage';
import { BranchDetailsPage } from './pages/public/BranchDetailsPage';
import { CustomerAuthPage } from './pages/public/CustomerAuthPage';
import { FindBranchPage } from './pages/public/FindBranchPage';
import { HomePage } from './pages/public/HomePage';
import { SmartVisitsPage } from './pages/public/SmartVisitsPage';
const AlertsPage = lazy(() => import('./pages/staff/AlertsPage').then(m => ({default:m.AlertsPage})));
const AnalyticsPage = lazy(() => import('./pages/staff/AnalyticsPage').then(m => ({default:m.AnalyticsPage})));
const CamerasPage = lazy(() => import('./pages/staff/CamerasPage').then(m => ({default:m.CamerasPage})));
const IncidentsPage = lazy(() => import('./pages/staff/IncidentsPage').then(m => ({default:m.IncidentsPage})));
const LiveMonitoringPage = lazy(() => import('./pages/staff/LiveMonitoringPage').then(m => ({default:m.LiveMonitoringPage})));
const MonitoringZonesPage = lazy(() => import('./pages/staff/MonitoringZonesPage').then(m => ({default:m.MonitoringZonesPage})));
const OverviewPage = lazy(() => import('./pages/staff/OverviewPage').then(m => ({default:m.OverviewPage})));
const PredictionsPage = lazy(() => import('./pages/staff/PredictionsPage').then(m => ({default:m.PredictionsPage})));
const SettingsPage = lazy(() => import('./pages/staff/SettingsPage').then(m => ({default:m.SettingsPage})));
const StaffLoginPage = lazy(() => import('./pages/staff/StaffLoginPage').then(m => ({default:m.StaffLoginPage})));

export default function App() {
  return (
    <VisioProvider>
      <BrowserRouter>
        <Suspense fallback={<div className="min-h-[55vh] grid place-items-center text-sm text-[#52657D]" role="status">Loading workspace…</div>}><Routes>
          {/* VISIO Public Routes */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/branches" element={<FindBranchPage />} />
            <Route path="/branches/:branchId" element={<BranchDetailsPage />} />
            <Route path="/smart-visits" element={<SmartVisitsPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/login" element={<CustomerAuthPage />} />
          </Route>

          {/* VISIO Control Staff Auth */}
          <Route path="/control/login" element={<StaffLoginPage />} />

          {/* VISIO Control Staff Dashboard Routes */}
          <Route path="/control" element={<StaffLayout />}>
            <Route index element={<Navigate to="/control/overview" replace />} />
            <Route path="overview" element={<OverviewPage />} />
            <Route path="live" element={<LiveMonitoringPage />} />
            <Route path="cameras" element={<CamerasPage />} />
            <Route path="zones" element={<MonitoringZonesPage />} />
            <Route path="alerts" element={<AlertsPage />} />
            <Route path="incidents" element={<IncidentsPage />} />
            <Route path="analytics" element={<AnalyticsPage />} />
            <Route path="predictions" element={<PredictionsPage />} />
            <Route path="audit" element={<AuditPage />} />
            <Route path="settings" element={<SettingsPage />} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes></Suspense>
      </BrowserRouter>
    </VisioProvider>
  );
}
