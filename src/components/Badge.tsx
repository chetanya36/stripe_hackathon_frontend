import { HTMLAttributes } from "react";
import { twMerge } from "tailwind-merge";

const statusColors: Record<string, string> = {
  READY: "bg-green-100 text-green-700",
  NEEDS_REVIEW: "bg-yellow-100 text-yellow-700",
  BLOCKED: "bg-red-100 text-red-700",
  PENDING_COMPLIANCE: "bg-blue-100 text-blue-700",
  DRAFT: "bg-gray-100 text-gray-700",
  FINALIZED: "bg-indigo-100 text-indigo-700",
  PAID: "bg-emerald-100 text-emerald-700",
  pending: "bg-gray-100 text-gray-700",
  paid: "bg-emerald-100 text-emerald-700",
  failed: "bg-red-100 text-red-700",
  VALID: "bg-emerald-100 text-emerald-700",
  INVALID: "bg-red-100 text-red-700",
  PENDING: "bg-yellow-100 text-yellow-700",
  NOT_SUBMITTED: "bg-gray-100 text-gray-700",
  MANUAL_REVIEW_REQUIRED: "bg-orange-100 text-orange-700",
  UNAVAILABLE: "bg-gray-100 text-gray-700",
};

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  status?: string;
  variant?: "status" | "default";
}

const Badge = ({ status, variant = "default", className, ...props }: BadgeProps) => {
  if (variant === "default") {
    return (
      <span
        {...props}
        className={twMerge("inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-600", className)}
      />
    );
  }

  return (
    <span
      {...props}
      className={twMerge("inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium", (status ? statusColors[status] : undefined) || "bg-gray-100 text-gray-600", className)}
    />
  );
};

export { Badge };
