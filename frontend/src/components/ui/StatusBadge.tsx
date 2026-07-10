import type { ReactNode } from "react";

interface StatusBadgeProps {
  status: string;
  label?: ReactNode;
}

const statusStyles: Record<string, string> = {
  active: "bg-green-100 text-green-800",
  expired: "bg-red-100 text-red-800",
  terminated: "bg-gray-100 text-gray-800",
  uploaded: "bg-blue-100 text-blue-800",
  processing: "bg-yellow-100 text-yellow-800",
  extracted: "bg-green-100 text-green-800",
  confirmed: "bg-green-100 text-green-800",
  failed: "bg-red-100 text-red-800",
  scheduled: "bg-blue-100 text-blue-800",
  completed: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-800",
  no_show: "bg-gray-100 text-gray-800",
  draft: "bg-yellow-100 text-yellow-800",
  paid: "bg-green-100 text-green-800",
  income: "bg-green-100 text-green-800",
  expense: "bg-red-100 text-red-800",
  pending_invoice: "bg-yellow-100 text-yellow-800",
  low_stock: "bg-orange-100 text-orange-800",
  maintenance_due: "bg-purple-100 text-purple-800",
  salary_due: "bg-blue-100 text-blue-800",
  appointment_reminder: "bg-indigo-100 text-indigo-800",
  in: "bg-blue-100 text-blue-800",
  out: "bg-red-100 text-red-800",
  adjustment: "bg-purple-100 text-purple-800",
};

export function StatusBadge({ status, label }: StatusBadgeProps) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${statusStyles[status] ?? "bg-gray-100 text-gray-800"}`}>
      {label ?? status}
    </span>
  );
}
