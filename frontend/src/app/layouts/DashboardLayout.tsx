import { NavLink } from "react-router-dom";
import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/features/auth/auth.store";
import { House, Pill, ArrowsLeftRight, Warning, ThermometerSimple, Users, SignOut } from "@phosphor-icons/react";
import { useAlertsStore } from "@/features/alerts/alerts.store";

export function DashboardLayout({ children }: { children: ReactNode }) {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const alerts = useAlertsStore((state) => state.alerts);
  const pendingAlerts = alerts.filter((alert) => !alert.acknowledged).length;
  const navClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-2 rounded-md px-3 py-2 text-sm transition ${isActive ? "bg-slate-900 text-white" : "border bg-background hover:bg-slate-100"}`;

  return (
    <main className="h-screen bg-gradient-to-br from-stone-100 via-zinc-100 to-slate-200 p-4 md:p-6">
      <div className="mx-auto grid h-full max-w-7xl gap-4 lg:grid-cols-[280px_1fr]">
        <aside className="rounded-xl border bg-card p-4 shadow-sm">
          <h1 className="text-xl font-semibold">Sistema de Gabinete</h1>
          <p className="mb-3 text-sm text-muted-foreground">Usuario: {user?.username}</p>
          <div className="mb-3 flex items-center gap-2">
            <Badge>{user?.role}</Badge>
            <Button variant="secondary" size="sm" onClick={logout}><SignOut size={16} />Salir</Button>
          </div>
          <nav className="flex flex-col gap-2">
            <NavLink className={navClass} to="/"><House size={16} />Inicio</NavLink>
            <NavLink className={navClass} to="/medications"><Pill size={16} />Medicamentos</NavLink>
            <NavLink className={navClass} to="/inventory"><ArrowsLeftRight size={16} />Movimientos</NavLink>
            <NavLink className={navClass} to="/alerts"><Warning size={16} />Alertas {pendingAlerts > 0 && <span className="rounded bg-red-600 px-1.5 py-0.5 text-xs text-white">{pendingAlerts}</span>}</NavLink>
            <NavLink className={navClass} to="/sensors"><ThermometerSimple size={16} />Sensores</NavLink>
            {user?.role === "admin" && <NavLink className={navClass} to="/users"><Users size={16} />Usuarios</NavLink>}
          </nav>
        </aside>
        <section className="h-full overflow-y-auto rounded-xl border bg-card p-4 shadow-sm md:p-6">{children}</section>
      </div>
    </main>
  );
}
