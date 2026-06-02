import { cn, STATUS_COLORS, STATUS_LABELS } from "@/lib/utils";
import type { RoleStatus } from "@/lib/types";

interface StatusBadgeProps {
  status: RoleStatus;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium",
        STATUS_COLORS[status],
        className
      )}
    >
      {STATUS_LABELS[status]}
    </span>
  );
}
