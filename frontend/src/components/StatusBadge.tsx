import type { AppointmentStatus } from "../types/appointment";

interface StatusConfig {
  label: string;
  className: string;
  dotColor: string;
}

const STATUS_CONFIG: Record<AppointmentStatus, StatusConfig> = {
  pendiente: {
    label: "Pendiente",
    className: "bg-amber-50 text-amber-700 ring-amber-600/20",
    dotColor: "bg-amber-500",
  },
  confirmada: {
    label: "Confirmada",
    className: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
    dotColor: "bg-emerald-500",
  },
  cancelada: {
    label: "Cancelada",
    className: "bg-red-50 text-red-600 ring-red-600/20",
    dotColor: "bg-red-500",
  },
  completada: {
    label: "Completada",
    className: "bg-teal-50 text-teal-700 ring-teal-600/20",
    dotColor: "bg-teal-500",
  },
};

interface Props {
  status: AppointmentStatus;
  size?: "sm" | "md";
}

export default function StatusBadge({ status, size = "sm" }: Props) {
  const config = STATUS_CONFIG[status] ?? STATUS_CONFIG["pendiente"];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full ring-1 ring-inset font-medium ${config.className} ${
        size === "md" ? "px-3 py-1 text-sm" : "px-2.5 py-0.5 text-xs"
      }`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${config.dotColor}`} />
      {config.label}
    </span>
  );
}
