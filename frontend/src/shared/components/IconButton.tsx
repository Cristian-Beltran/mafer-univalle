import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";

export function IconButton({
  icon,
  label,
  onClick,
  variant = "secondary",
  size = "sm",
  destructive = false,
}: {
  icon: ReactNode;
  label: string;
  onClick: () => void;
  variant?: "default" | "secondary" | "destructive";
  size?: "sm" | "default";
  destructive?: boolean;
}) {
  return (
    <Button
      size={size}
      variant={destructive ? "destructive" : variant}
      title={label}
      aria-label={label}
      className="h-9 w-9 p-0"
      onClick={onClick}
    >
      {icon}
    </Button>
  );
}
