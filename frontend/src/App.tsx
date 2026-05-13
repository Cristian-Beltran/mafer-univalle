import { Suspense, lazy, useEffect } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { DashboardLayout } from "@/app/layouts/DashboardLayout";
import { PrivateRoute } from "@/shared/components/guards/PrivateRoute";
import { RoleGuard } from "@/shared/components/guards/RoleGuard";
import { Toaster } from "@/components/ui/sonner";
import { useAuthStore } from "@/features/auth/auth.store";
import { GlobalAlertsListener } from "@/features/alerts/components/GlobalAlertsListener";
import { GlobalCriticalBanner } from "@/features/alerts/components/GlobalCriticalBanner";

const LoginPage = lazy(() => import("@/app/pages/LoginPage").then((module) => ({ default: module.LoginPage })));
const DashboardPage = lazy(() =>
  import("@/app/pages/DashboardPage").then((module) => ({ default: module.DashboardPage })),
);
const MedicationsPage = lazy(() =>
  import("@/app/pages/MedicationsPage").then((module) => ({ default: module.MedicationsPage })),
);
const InventoryPage = lazy(() =>
  import("@/app/pages/InventoryPage").then((module) => ({ default: module.InventoryPage })),
);
const UsersPage = lazy(() => import("@/app/pages/UsersPage").then((module) => ({ default: module.UsersPage })));
const AlertsPage = lazy(() => import("@/app/pages/AlertsPage").then((module) => ({ default: module.AlertsPage })));
const SensorsPage = lazy(() => import("@/app/pages/SensorsPage").then((module) => ({ default: module.SensorsPage })));

function App() {
  const hydrate = useAuthStore((state) => state.hydrate);

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  return (
    <>
      <GlobalAlertsListener />
      <GlobalCriticalBanner />
      <Routes>
        <Route path="/login" element={<Suspense fallback={<p className="p-6">Cargando...</p>}><LoginPage /></Suspense>} />
        <Route
          path="/"
          element={
            <PrivateRoute>
              <Suspense fallback={<p className="p-6">Cargando...</p>}>
                <DashboardLayout>
                  <DashboardPage />
                </DashboardLayout>
              </Suspense>
            </PrivateRoute>
          }
        />
        <Route
          path="/medications"
          element={
            <PrivateRoute>
              <Suspense fallback={<p className="p-6">Cargando...</p>}>
                <DashboardLayout>
                  <MedicationsPage />
                </DashboardLayout>
              </Suspense>
            </PrivateRoute>
          }
        />
        <Route
          path="/inventory"
          element={
            <PrivateRoute>
              <Suspense fallback={<p className="p-6">Cargando...</p>}>
                <DashboardLayout>
                  <InventoryPage />
                </DashboardLayout>
              </Suspense>
            </PrivateRoute>
          }
        />
        <Route
          path="/alerts"
          element={
            <PrivateRoute>
              <Suspense fallback={<p className="p-6">Cargando...</p>}>
                <DashboardLayout>
                  <AlertsPage />
                </DashboardLayout>
              </Suspense>
            </PrivateRoute>
          }
        />
        <Route
          path="/users"
          element={
            <PrivateRoute>
              <RoleGuard role="admin">
                <Suspense fallback={<p className="p-6">Cargando...</p>}>
                  <DashboardLayout>
                    <UsersPage />
                  </DashboardLayout>
                </Suspense>
              </RoleGuard>
            </PrivateRoute>
          }
        />
        <Route
          path="/sensors"
          element={
            <PrivateRoute>
              <Suspense fallback={<p className="p-6">Cargando...</p>}>
                <DashboardLayout>
                  <SensorsPage />
                </DashboardLayout>
              </Suspense>
            </PrivateRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Toaster />
    </>
  );
}

export default App;
