import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from './context/auth.js'
import { RequireAuth } from './components/layout/RequireAuth.jsx'
import { AppShell } from './components/layout/AppShell.jsx'

const LoginPage = lazy(() => import('./pages/LoginPage.jsx').then((module) => ({ default: module.LoginPage })))
const DashboardPage = lazy(() => import('./pages/DashboardPage.jsx').then((module) => ({ default: module.DashboardPage })))
const RegistryPage = lazy(() => import('./pages/RegistryPage.jsx').then((module) => ({ default: module.RegistryPage })))
const EventsPage = lazy(() => import('./pages/EventsPage.jsx').then((module) => ({ default: module.EventsPage })))
const AttendancePage = lazy(() => import('./pages/AttendancePage.jsx').then((module) => ({ default: module.AttendancePage })))
const AssistancePage = lazy(() => import('./pages/AssistancePage.jsx').then((module) => ({ default: module.AssistancePage })))
const ProfilePage = lazy(() => import('./pages/ProfilePage.jsx').then((module) => ({ default: module.ProfilePage })))

export default function App() {
  return <Suspense fallback={<div className="grid min-h-screen place-items-center text-sm text-slate-500">Loading workspace…</div>}><Routes>
    <Route path="/login" element={<LoginPage />} />
    <Route element={<RequireAuth />}>
      <Route element={<AppShell />}>
        <Route index element={<HomeRedirect />} />
        <Route element={<RequireAuth roles={['ADMIN', 'STAFF']} />}>
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="registry" element={<RegistryPage />} />
          <Route path="attendance" element={<AttendancePage />} />
        </Route>
        <Route path="events" element={<EventsPage />} />
        <Route path="assistance" element={<AssistancePage />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route path="*" element={<HomeRedirect />} />
      </Route>
    </Route>
  </Routes></Suspense>
}

function HomeRedirect() {
  const { user } = useAuth()
  return <Navigate to={user?.role === 'YOUTH' ? '/events' : '/dashboard'} replace />
}
