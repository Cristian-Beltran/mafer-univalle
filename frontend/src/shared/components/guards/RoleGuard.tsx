import { Navigate } from "react-router-dom";
import type { ReactNode } from "react";
import { useAuthStore } from "@/features/auth/auth.store";
import type { UserRole } from "@/shared/types/domain";

export function RoleGuard({ role, children }: { role: UserRole; children: ReactNode }) {
  const user = useAuthStore((state) => state.user);
  if (!user || user.role !== role) {
    return <Navigate to="/" replace />;
  }
  return <>{children}</>;
}
