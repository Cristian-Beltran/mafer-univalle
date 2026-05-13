import { AuthLayout } from "@/app/layouts/AuthLayout";
import { LoginForm } from "@/features/auth/components/LoginForm";
import { useAuthStore } from "@/features/auth/auth.store";
import { Navigate } from "react-router-dom";

export function LoginPage() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return (
    <AuthLayout>
      <div className="w-full max-w-[420px]">
        <LoginForm />
      </div>
    </AuthLayout>
  );
}
