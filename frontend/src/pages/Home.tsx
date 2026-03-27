import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import Layout from "../components/Layout";
import { useAuth } from "../context/AuthContext";
import StatusBadge from "../components/StatusBadge";
import ConfirmModal from "../components/ConfirmModal";
import CancelModal from "../components/CancelModal";
import { appointmentService, getErrorMessage } from "../services/api";
import type { Appointment, AppointmentStatus } from "../types/appointment";

// ── Inline SVG icons ──────────────────────────────────────────────────────────

const IcCalendar = () => (
  <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
  </svg>
);
const IcClock = () => (
  <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);
const IcCheckCircle = () => (
  <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);
const IcBan = () => (
  <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
  </svg>
);
const IcEye = () => (
  <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
  </svg>
);
const IcEdit = () => (
  <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
  </svg>
);
const IcTrash = () => (
  <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
  </svg>
);
const IcPlus = () => (
  <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
  </svg>
);
const IcChevronRight = () => (
  <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
  </svg>
);

// ── Avatar colors ─────────────────────────────────────────────────────────────

const AVATAR_COLORS = [
  "bg-violet-100 text-violet-700",
  "bg-sky-100 text-sky-700",
  "bg-emerald-100 text-emerald-700",
  "bg-rose-100 text-rose-700",
  "bg-amber-100 text-amber-700",
  "bg-indigo-100 text-indigo-700",
];

function avatarColor(name: string) {
  const code = name.charCodeAt(0) % AVATAR_COLORS.length;
  return AVATAR_COLORS[code];
}

// ── Weekly calendar strip ─────────────────────────────────────────────────────

function WeekStrip({ appointments }: { appointments: Appointment[] }) {
  const today = new Date();
  const days = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
  const week = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today);
    d.setDate(today.getDate() - today.getDay() + i);
    return d;
  });

  const apptDays = new Set(
    appointments.map((a) => new Date(a.appointmentDate).toDateString())
  );

  return (
    <div className="flex justify-between gap-1">
      {week.map((d, i) => {
        const isToday = d.toDateString() === today.toDateString();
        const hasAppt = apptDays.has(d.toDateString());
        return (
          <div
            key={i}
            className={`flex flex-col items-center gap-1.5 flex-1 py-2 rounded-xl cursor-default transition-all ${
              isToday
                ? "bg-indigo-600 text-white shadow-md"
                : "hover:bg-gray-50"
            }`}
          >
            <span className={`text-[10px] font-medium ${isToday ? "text-indigo-200" : "text-gray-400"}`}>
              {days[d.getDay()]}
            </span>
            <span className={`text-sm font-bold ${isToday ? "text-white" : "text-gray-700"}`}>
              {d.getDate()}
            </span>
            {hasAppt && (
              <span className={`w-1.5 h-1.5 rounded-full ${isToday ? "bg-indigo-200" : "bg-indigo-400"}`} />
            )}
            {!hasAppt && <span className="w-1.5 h-1.5" />}
          </div>
        );
      })}
    </div>
  );
}

// ── Stat card ─────────────────────────────────────────────────────────────────

interface StatProps {
  label: string;
  value: number;
  icon: React.ReactNode;
  iconBg: string;
  iconColor: string;
  delta?: string;
}

function StatCard({ label, value, icon, iconBg, iconColor, delta }: StatProps) {
  return (
    <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 flex items-center gap-4">
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${iconBg}`}>
        <span className={`w-5 h-5 ${iconColor}`}>{icon}</span>
      </div>
      <div className="min-w-0">
        <p className="text-2xl font-bold text-gray-900 leading-none">{value}</p>
        <p className="text-xs text-gray-400 mt-0.5 truncate">{label}</p>
      </div>
      {delta !== undefined && (
        <span className="ml-auto text-xs text-emerald-600 font-medium shrink-0">{delta}</span>
      )}
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────

export default function Home() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toDelete, setToDelete] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [statusLoading, setStatusLoading] = useState<string | null>(null);
  const [toCancel, setToCancel] = useState<string | null>(null);
  const [cancelLoading, setCancelLoading] = useState(false);
  const [search, setSearch] = useState("");

  // ── Data fetching ──────────────────────────────────────────────────────────
  const loadAppointments = useCallback(async () => {
    try {
      setError(null);
      const data = await appointmentService.getAll();
      setAppointments(data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAppointments();
  }, [loadAppointments]);

  // ── Delete ─────────────────────────────────────────────────────────────────
  const handleDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await appointmentService.remove(toDelete);
      setAppointments((prev) => prev.filter((a) => a.id !== toDelete));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setDeleting(false);
      setToDelete(null);
    }
  };

  // ── Status change ──────────────────────────────────────────────────────────
  const handleStatusChange = (id: string, status: AppointmentStatus) => {
    if (status === "cancelada") {
      setToCancel(id);
      return;
    }
    void (async () => {
      setStatusLoading(id);
      try {
        const updated = await appointmentService.updateStatus(id, status);
        setAppointments((prev) => prev.map((a) => (a.id === id ? updated : a)));
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setStatusLoading(null);
      }
    })();
  };

  // ── Confirm cancellation with reason ──────────────────────────────────────
  const handleCancelConfirm = async (reason: string) => {
    if (!toCancel) return;
    setCancelLoading(true);
    try {
      const updated = await appointmentService.updateStatus(toCancel, "cancelada", reason || undefined);
      setAppointments((prev) => prev.map((a) => (a.id === toCancel ? updated : a)));
      setToCancel(null);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setCancelLoading(false);
    }
  };

  // ── Active appointments (exclude completed) ────────────────────────────────
  const active = appointments.filter((a) => a.status !== "completada");

  // ── Stats ──────────────────────────────────────────────────────────────────
  const total = active.length;
  const pendiente = active.filter((a) => a.status === "pendiente").length;
  const confirmada = active.filter((a) => a.status === "confirmada").length;
  const cancelada = active.filter((a) => a.status === "cancelada").length;

  // ── Filtered table list (active only) ─────────────────────────────────────
  const filtered = active.filter(
    (a) =>
      a.patientName.toLowerCase().includes(search.toLowerCase()) ||
      a.doctorName.toLowerCase().includes(search.toLowerCase()) ||
      a.reason.toLowerCase().includes(search.toLowerCase())
  );

  // ── Upcoming (next 5 active by date) ──────────────────────────────────────
  const upcoming = [...active]
    .filter((a) => new Date(a.appointmentDate) >= new Date())
    .sort(
      (a, b) =>
        new Date(a.appointmentDate).getTime() -
        new Date(b.appointmentDate).getTime()
    )
    .slice(0, 5);

  // ── Helpers ────────────────────────────────────────────────────────────────
  const fmtDate = (iso: string) =>
    new Date(iso).toLocaleDateString("es-ES", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  const fmtTime = (iso: string) =>
    new Date(iso).toLocaleTimeString("es-ES", {
      hour: "2-digit",
      minute: "2-digit",
    });

  const greeting = (() => {
    const h = new Date().getHours();
    if (h < 12) return "Buenos días";
    if (h < 18) return "Buenas tardes";
    return "Buenas noches";
  })();

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <Layout searchValue={search} onSearchChange={setSearch}>
      <div className="flex gap-6 items-start">
        {/* ── Left / Main column ──────────────────────────────────────────── */}
        <div className="flex-1 min-w-0 flex flex-col gap-6">

          {/* Welcome banner */}
          <div className="relative bg-gradient-to-r from-indigo-600 to-violet-600 rounded-2xl overflow-hidden shadow-md">
            <div className="px-7 py-6 relative z-10">
              <p className="text-indigo-200 text-sm font-medium">{greeting},</p>
              <h2 className="text-white text-2xl font-bold mt-1">
                {user?.name ?? "Administrador"} 👋
              </h2>
              <p className="text-indigo-200 text-sm mt-2 max-w-xs">
                Tienes{" "}
                <span className="text-white font-semibold">
                  {loading ? "…" : `${pendiente} cita${pendiente !== 1 ? "s" : ""}`}
                </span>{" "}
                pendiente{pendiente !== 1 ? "s" : ""} por atender hoy.
              </p>
              <Link
                to="/appointments/new"
                className="mt-4 inline-flex items-center gap-1.5 bg-white text-indigo-700 text-sm font-semibold px-4 py-2 rounded-xl shadow hover:shadow-md transition-all hover:bg-indigo-50"
              >
                <span className="w-4 h-4"><IcPlus /></span>
                Agendar cita
              </Link>
            </div>

            {/* Decorative circles */}
            <div className="absolute -top-10 -right-10 w-52 h-52 bg-white/10 rounded-full pointer-events-none" />
            <div className="absolute bottom-0 right-32 w-28 h-28 bg-white/5 rounded-full pointer-events-none" />
            {/* SVG stethoscope decoration */}
            <svg
              className="absolute right-6 bottom-0 h-28 w-28 text-white/20 pointer-events-none"
              fill="none"
              viewBox="0 0 100 100"
              stroke="currentColor"
              strokeWidth={3}
            >
              <circle cx="70" cy="70" r="18" />
              <path d="M30 10 C30 10 20 10 20 25 L20 55 C20 70 35 75 50 75 L55 75 C65 75 70 68 70 60" />
              <circle cx="20" cy="12" r="5" fill="currentColor" stroke="none" />
              <circle cx="30" cy="12" r="5" fill="currentColor" stroke="none" />
            </svg>
          </div>

          {/* Stats row */}
          <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
            <StatCard
              label="Total de citas"
              value={total}
              icon={<IcCalendar />}
              iconBg="bg-indigo-50"
              iconColor="text-indigo-600"
            />
            <StatCard
              label="Pendientes"
              value={pendiente}
              icon={<IcClock />}
              iconBg="bg-amber-50"
              iconColor="text-amber-600"
            />
            <StatCard
              label="Confirmadas"
              value={confirmada}
              icon={<IcCheckCircle />}
              iconBg="bg-emerald-50"
              iconColor="text-emerald-600"
            />
            <StatCard
              label="Canceladas"
              value={cancelada}
              icon={<IcBan />}
              iconBg="bg-red-50"
              iconColor="text-red-500"
            />
          </div>

          {/* Error banner */}
          {error && (
            <div className="flex items-center gap-3 bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm">
              <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span className="flex-1">{error}</span>
              <button onClick={() => setError(null)} className="text-red-400 hover:text-red-600">✕</button>
            </div>
          )}

          {/* Appointments table card */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            {/* Card header */}
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-gray-900">Citas médicas</h2>
                <p className="text-xs text-gray-400 mt-0.5">
                  {filtered.length} resultado{filtered.length !== 1 ? "s" : ""}
                  {search && ` para "${search}"`}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => window.print()}
                  title="Exportar PDF"
                  className="inline-flex items-center gap-1.5 border border-gray-200 bg-white hover:bg-gray-50 text-gray-600 text-sm font-medium px-3 py-2 rounded-xl shadow-sm transition-colors"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                  </svg>
                  PDF
                </button>
                <Link
                  to="/appointments/new"
                  className="inline-flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-3.5 py-2 rounded-xl shadow-sm transition-colors"
                >
                  <span className="w-4 h-4"><IcPlus /></span>
                  Nueva cita
                </Link>
              </div>
            </div>

            {/* Loading skeleton */}
            {loading && (
              <div className="divide-y divide-gray-50">
                {[1, 2, 3].map((n) => (
                  <div key={n} className="px-6 py-4 flex gap-4 animate-pulse">
                    <div className="w-9 h-9 bg-gray-100 rounded-full shrink-0" />
                    <div className="flex-1 space-y-2 py-1">
                      <div className="h-3 bg-gray-100 rounded w-1/3" />
                      <div className="h-3 bg-gray-50 rounded w-1/2" />
                    </div>
                    <div className="w-20 h-6 bg-gray-100 rounded-full" />
                  </div>
                ))}
              </div>
            )}

            {/* Empty state */}
            {!loading && filtered.length === 0 && (
              <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
                <div className="w-16 h-16 bg-indigo-50 rounded-2xl flex items-center justify-center mb-4">
                  <span className="w-8 h-8 text-indigo-400"><IcCalendar /></span>
                </div>
                <h3 className="text-sm font-semibold text-gray-900 mb-1">
                  {search ? "Sin resultados" : "Sin citas registradas"}
                </h3>
                <p className="text-sm text-gray-400 mb-4">
                  {search
                    ? "Prueba con otro término de búsqueda."
                    : "Crea la primera cita para comenzar."}
                </p>
                {!search && (
                  <Link
                    to="/appointments/new"
                    className="inline-flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-4 py-2 rounded-xl transition-colors"
                  >
                    <span className="w-4 h-4"><IcPlus /></span>
                    Nueva cita
                  </Link>
                )}
              </div>
            )}

            {/* Table */}
            {!loading && filtered.length > 0 && (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-xs font-semibold text-gray-400 uppercase tracking-wider bg-gray-50/60">
                      <th className="px-6 py-3.5">Paciente</th>
                      <th className="px-4 py-3.5 hidden md:table-cell">Doctor</th>
                      <th className="px-4 py-3.5 hidden lg:table-cell">Fecha</th>
                      <th className="px-4 py-3.5 hidden lg:table-cell">Hora</th>
                      <th className="px-4 py-3.5">Estado</th>
                      <th className="px-4 py-3.5 text-right">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {filtered.map((appt) => (
                      <tr
                        key={appt.id}
                        className="hover:bg-indigo-50/30 transition-colors group"
                      >
                        {/* Patient */}
                        <td className="px-6 py-3.5">
                          <div className="flex items-center gap-3">
                            <div
                              className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm shrink-0 ${avatarColor(appt.patientName)}`}
                            >
                              {appt.patientName.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <p className="font-semibold text-gray-900">
                                {appt.patientName}
                              </p>
                              <p className="text-xs text-gray-400 md:hidden">
                                {appt.doctorName}
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* Doctor */}
                        <td className="px-4 py-3.5 text-gray-600 hidden md:table-cell">
                          <div className="flex items-center gap-2">
                            <div className="w-6 h-6 rounded-full bg-violet-100 text-violet-700 flex items-center justify-center text-[10px] font-bold shrink-0">
                              {appt.doctorName.charAt(0).toUpperCase()}
                            </div>
                            <span className="truncate max-w-[140px]">{appt.doctorName}</span>
                          </div>
                        </td>

                        {/* Date */}
                        <td className="px-4 py-3.5 text-gray-600 hidden lg:table-cell whitespace-nowrap">
                          {fmtDate(appt.appointmentDate)}
                        </td>

                        {/* Time */}
                        <td className="px-4 py-3.5 hidden lg:table-cell">
                          <span className="inline-flex items-center gap-1 text-gray-500">
                            <span className="w-3.5 h-3.5 text-gray-400"><IcClock /></span>
                            {fmtTime(appt.appointmentDate)}
                          </span>
                        </td>

                        {/* Status */}
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-2">
                            <select
                              value={appt.status}
                              disabled={statusLoading === appt.id}
                              onChange={(e) =>
                                handleStatusChange(
                                  appt.id,
                                  e.target.value as AppointmentStatus
                                )
                              }
                              className="text-xs border-0 bg-transparent font-medium focus:outline-none cursor-pointer disabled:opacity-50 pr-4"
                              style={{ appearance: "none" }}
                            >
                              <option value="pendiente">Pendiente</option>
                              <option value="confirmada">Confirmada</option>
                              <option value="cancelada">Cancelada</option>
                              <option value="completada">Completada</option>
                            </select>
                            <StatusBadge status={appt.status} size="sm" />
                            {statusLoading === appt.id && (
                              <div className="w-3.5 h-3.5 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin" />
                            )}
                          </div>
                        </td>

                        {/* Actions */}
                        <td className="px-4 py-3.5">
                          <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            {/* Complete */}
                            {appt.status !== "completada" && appt.status !== "cancelada" && (
                              <button
                                onClick={() => void handleStatusChange(appt.id, "completada")}
                                title="Marcar como completada"
                                className="p-1.5 rounded-lg text-gray-400 hover:text-teal-600 hover:bg-teal-50 transition-colors"
                              >
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                              </button>
                            )}
                            <Link
                              to={`/appointments/${appt.id}`}
                              title="Ver detalle"
                              className="p-1.5 rounded-lg text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                            >
                              <span className="w-4 h-4 block"><IcEye /></span>
                            </Link>
                            <Link
                              to={`/appointments/${appt.id}/edit`}
                              title="Editar"
                              className="p-1.5 rounded-lg text-gray-400 hover:text-amber-600 hover:bg-amber-50 transition-colors"
                            >
                              <span className="w-4 h-4 block"><IcEdit /></span>
                            </Link>
                            <button
                              onClick={() => setToDelete(appt.id)}
                              title="Eliminar"
                              className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                            >
                              <span className="w-4 h-4 block"><IcTrash /></span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Footer */}
            {!loading && appointments.length > 5 && (
              <div className="px-6 py-3 border-t border-gray-50 flex items-center justify-between">
                <span className="text-xs text-gray-400">
                  Mostrando {filtered.length} de {total} citas
                </span>
              </div>
            )}
          </div>
        </div>

        {/* ── Right panel ─────────────────────────────────────────────────── */}
        <aside className="w-72 shrink-0 hidden xl:flex flex-col gap-5">

          {/* Weekly calendar */}
          <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-gray-900">Esta semana</h3>
              <span className="text-xs text-gray-400">
                {new Date().toLocaleDateString("es-ES", { month: "long", year: "numeric" })}
              </span>
            </div>
            <WeekStrip appointments={appointments} />
          </div>

          {/* Upcoming appointments */}
          <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-gray-900">Próximas citas</h3>
              <Link
                to="/appointments/new"
                className="text-xs text-indigo-600 hover:text-indigo-700 font-medium flex items-center gap-0.5"
              >
                Ver todas
                <span className="w-3 h-3"><IcChevronRight /></span>
              </Link>
            </div>

            {loading && (
              <div className="space-y-3">
                {[1, 2, 3].map((n) => (
                  <div key={n} className="flex gap-3 animate-pulse">
                    <div className="w-8 h-8 bg-gray-100 rounded-full shrink-0" />
                    <div className="flex-1 space-y-1.5 py-0.5">
                      <div className="h-2.5 bg-gray-100 rounded w-2/3" />
                      <div className="h-2 bg-gray-50 rounded w-1/2" />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {!loading && upcoming.length === 0 && (
              <p className="text-xs text-gray-400 text-center py-4">
                No hay citas próximas.
              </p>
            )}

            {!loading && upcoming.length > 0 && (
              <div className="space-y-3">
                {upcoming.map((appt) => (
                  <Link
                    key={appt.id}
                    to={`/appointments/${appt.id}`}
                    className="flex items-center gap-3 group"
                  >
                    <div
                      className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold shrink-0 ${avatarColor(appt.patientName)}`}
                    >
                      {appt.patientName.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-gray-900 truncate group-hover:text-indigo-600 transition-colors">
                        {appt.patientName}
                      </p>
                      <p className="text-[11px] text-gray-400 truncate">
                        {fmtDate(appt.appointmentDate)} · {fmtTime(appt.appointmentDate)}
                      </p>
                    </div>
                    <StatusBadge status={appt.status} size="sm" />
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Status distribution */}
          <div className="bg-indigo-700 rounded-2xl p-5 shadow-md text-white">
            <h3 className="text-sm font-bold mb-1">Distribución de estados</h3>
            <p className="text-indigo-300 text-xs mb-4">
              {total} cita{total !== 1 ? "s" : ""} en total
            </p>

            {[
              { label: "Pendientes",  value: pendiente,  bg: "bg-amber-400",   text: "text-amber-300" },
              { label: "Confirmadas", value: confirmada, bg: "bg-emerald-400",  text: "text-emerald-300" },
              { label: "Canceladas",  value: cancelada,  bg: "bg-red-400",     text: "text-red-300" },
            ].map(({ label, value, bg, text }) => (
              <div key={label} className="mb-3 last:mb-0">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-xs text-indigo-200">{label}</span>
                  <span className={`text-xs font-bold ${text}`}>{value}</span>
                </div>
                <div className="h-2 rounded-full bg-indigo-600/60">
                  <div
                    className={`h-2 rounded-full ${bg} transition-all duration-700`}
                    style={{
                      width: total > 0 ? `${Math.round((value / total) * 100)}%` : "0%",
                    }}
                  />
                </div>
              </div>
            ))}

            {total === 0 && (
              <p className="text-indigo-300 text-xs text-center py-2">
                Sin datos disponibles.
              </p>
            )}
          </div>
        </aside>
      </div>

      {/* Confirm delete modal */}
      {toDelete && (
        <ConfirmModal
          title="¿Eliminar cita?"
          message="Esta acción no se puede deshacer. La cita será eliminada permanentemente."
          onConfirm={() => void handleDelete()}
          onCancel={() => setToDelete(null)}
          loading={deleting}
        />
      )}

      {/* Cancel with reason modal */}
      {toCancel && (
        <CancelModal
          onConfirm={(reason) => void handleCancelConfirm(reason)}
          onCancel={() => setToCancel(null)}
          loading={cancelLoading}
        />
      )}
    </Layout>
  );
}
