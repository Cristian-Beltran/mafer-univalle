import type { ReactNode } from "react";

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top_left,_#e2e8f0,_#f8fafc_40%,_#e5e7eb)] p-6">
      <div className="mx-auto grid min-h-[calc(100vh-3rem)] w-full max-w-6xl overflow-hidden rounded-2xl border bg-white shadow-2xl lg:grid-cols-2">
        <section className="hidden bg-gradient-to-br from-slate-900 via-slate-800 to-zinc-900 p-10 text-white lg:flex lg:flex-col lg:justify-between">
          <div>
            <h1 className="text-3xl font-semibold">Control de Gabinete Medico</h1>
            <p className="mt-3 text-sm text-slate-200">Inventario, alertas y monitoreo en tiempo real en un sistema cerrado y seguro.</p>
          </div>
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="rounded-lg border border-white/20 p-3">
              <p className="text-xl font-semibold">24/7</p>
              <p className="text-xs text-slate-300">Monitoreo</p>
            </div>
            <div className="rounded-lg border border-white/20 p-3">
              <p className="text-xl font-semibold">JWT</p>
              <p className="text-xs text-slate-300">Seguridad</p>
            </div>
            <div className="rounded-lg border border-white/20 p-3">
              <p className="text-xl font-semibold">MQTT</p>
              <p className="text-xs text-slate-300">Telemetria</p>
            </div>
          </div>
        </section>
        <section className="flex items-center justify-center p-6 md:p-10">{children}</section>
      </div>
    </main>
  );
}
