import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import Layout from "../components/Layout";
import StatusBadge from "../components/StatusBadge";
import ConfirmModal from "../components/ConfirmModal";
import { appointmentService, getErrorMessage } from "../services/api";
import type { Appointment } from "../types/appointment";

// ── Icons ─────────────────────────────────────────────────────────────────────

const IcHistory = () => (
  <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);
const IcEye = () => (
  <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
  </svg>
);
const IcTrash = () => (
  <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
  </svg>
);
const IcArrowLeft = () => (
  <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
  </svg>
);
const IcFilter = () => (
  <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
  </svg>
);

// ── Avatar colors ─────────────────────────────────────────────────────────────

const COLORS = [
  "bg-violet-100 text-violet-700",
  "bg-sky-100 text-sky-700",
  "bg-emerald-100 text-emerald-700",
  "bg-rose-100 text-rose-700",
  "bg-amber-100 text-amber-700",
  "bg-indigo-100 text-indigo-700",
];
const avatarColor = (name: string) => COLORS[name.charCodeAt(0) % COLORS.length];

// ── Main component ────────────────────────────────────────────────────────────

type FilterType = "all" | "completada" | "cancelada" | "past";

export default function History() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toDelete, setToDelete] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [filter, setFilter] = useState<FilterType>("all");
  const [search, setSearch] = useState("");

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

  // ── History = completed OR cancelled OR past their date ───────────────────
  const now = new Date();
  const history = appointments.filter((a) => {
    const isPast = new Date(a.appointmentDate) < now;
    return (
      a.status === "completada" ||
      a.status === "cancelada" ||
      (isPast && a.status !== "pendiente" && a.status !== "confirmada") ||
      (isPast && (a.status === "pendiente" || a.status === "confirmada"))
    );
  });

  // Apply filter
  const filtered = history.filter((a) => {
    let pass = true;
    if (filter === "completada") pass = a.status === "completada";
    else if (filter === "cancelada") pass = a.status === "cancelada";
    else if (filter === "past") pass = new Date(a.appointmentDate) < now && a.status !== "completada" && a.status !== "cancelada";

    if (!pass) return false;
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      a.patientName.toLowerCase().includes(q) ||
      a.doctorName.toLowerCase().includes(q) ||
      a.reason.toLowerCase().includes(q)
    );
  });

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

  const completedCount = history.filter((a) => a.status === "completada").length;
  const cancelledCount = history.filter((a) => a.status === "cancelada").length;
  const pastCount = history.filter(
    (a) => new Date(a.appointmentDate) < now && a.status !== "completada" && a.status !== "cancelada"
  ).length;

  const TABS: { key: FilterType; label: string; count: number }[] = [
    { key: "all", label: "Todas", count: history.length },
    { key: "completada", label: "Completadas", count: completedCount },
    { key: "past", label: "Pasadas", count: pastCount },
    { key: "cancelada", label: "Canceladas", count: cancelledCount },
  ];

  return (
    <Layout searchValue={search} onSearchChange={setSearch}>
      {/* Page header */}
      <div className="flex items-center gap-3 mb-6">
        <Link to="/" className="p-2 rounded-xl hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors">
          <span className="w-4 h-4 block"><IcArrowLeft /></span>
        </Link>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center">
            <span className="w-5 h-5 text-indigo-600"><IcHistory /></span>
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Historial de citas</h1>
            <p className="text-sm text-gray-400">
              Citas completadas, canceladas y pasadas
            </p>
          </div>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-teal-50 border border-teal-100 rounded-2xl p-4 flex items-center gap-3">
          <div className="w-9 h-9 bg-teal-100 rounded-xl flex items-center justify-center">
            <svg className="w-5 h-5 text-teal-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div>
            <p className="text-2xl font-bold text-teal-700">{completedCount}</p>
            <p className="text-xs text-teal-500">Completadas</p>
          </div>
        </div>
        <div className="bg-gray-50 border border-gray-100 rounded-2xl p-4 flex items-center gap-3">
          <div className="w-9 h-9 bg-gray-100 rounded-xl flex items-center justify-center">
            <svg className="w-5 h-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-700">{pastCount}</p>
            <p className="text-xs text-gray-400">Pasadas</p>
          </div>
        </div>
        <div className="bg-red-50 border border-red-100 rounded-2xl p-4 flex items-center gap-3">
          <div className="w-9 h-9 bg-red-100 rounded-xl flex items-center justify-center">
            <svg className="w-5 h-5 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
            </svg>
          </div>
          <div>
            <p className="text-2xl font-bold text-red-600">{cancelledCount}</p>
            <p className="text-xs text-red-400">Canceladas</p>
          </div>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="mb-4 flex items-center gap-3 bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm">
          <span className="flex-1">{error}</span>
          <button onClick={() => setError(null)} className="text-red-400 hover:text-red-600">✕</button>
        </div>
      )}

      {/* Table card */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {/* Tabs + search */}
        <div className="px-6 py-3 border-b border-gray-100 flex items-center gap-2 flex-wrap">
          <span className="w-4 h-4 text-gray-400 shrink-0"><IcFilter /></span>
          {TABS.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setFilter(tab.key)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                filter === tab.key
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "text-gray-500 hover:bg-gray-50"
              }`}
            >
              {tab.label}
              <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                filter === tab.key ? "bg-indigo-500 text-white" : "bg-gray-100 text-gray-500"
              }`}>
                {tab.count}
              </span>
            </button>
          ))}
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
              </div>
            ))}
          </div>
        )}

        {/* Empty state */}
        {!loading && filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
            <div className="w-16 h-16 bg-gray-50 rounded-2xl flex items-center justify-center mb-4">
              <span className="w-8 h-8 text-gray-300"><IcHistory /></span>
            </div>
            <h3 className="text-sm font-semibold text-gray-700 mb-1">Sin registros</h3>
            <p className="text-sm text-gray-400">
              {search
                ? "No hay resultados para esa búsqueda."
                : "No hay citas en el historial todavía."}
            </p>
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
                  <tr key={appt.id} className="hover:bg-gray-50/50 transition-colors group">
                    {/* Patient */}
                    <td className="px-6 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm shrink-0 ${avatarColor(appt.patientName)}`}>
                          {appt.patientName.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-semibold text-gray-700">{appt.patientName}</p>
                          <p className="text-xs text-gray-400 md:hidden">{appt.doctorName}</p>
                        </div>
                      </div>
                    </td>

                    {/* Doctor */}
                    <td className="px-4 py-3.5 text-gray-500 hidden md:table-cell">
                      {appt.doctorName}
                    </td>

                    {/* Date */}
                    <td className="px-4 py-3.5 text-gray-500 hidden lg:table-cell whitespace-nowrap">
                      {fmtDate(appt.appointmentDate)}
                    </td>

                    {/* Time */}
                    <td className="px-4 py-3.5 text-gray-500 hidden lg:table-cell">
                      {fmtTime(appt.appointmentDate)}
                    </td>

                    {/* Status */}
                    <td className="px-4 py-3.5">
                      <StatusBadge status={appt.status} size="sm" />
                    </td>

                    {/* Actions */}
                    <td className="px-4 py-3.5">
                      <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Link
                          to={`/appointments/${appt.id}`}
                          title="Ver detalle"
                          className="p-1.5 rounded-lg text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                        >
                          <span className="w-4 h-4 block"><IcEye /></span>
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

        {!loading && filtered.length > 0 && (
          <div className="px-6 py-3 border-t border-gray-50">
            <span className="text-xs text-gray-400">
              {filtered.length} registro{filtered.length !== 1 ? "s" : ""} en el historial
            </span>
          </div>
        )}
      </div>

      {toDelete && (
        <ConfirmModal
          title="¿Eliminar del historial?"
          message="Esta acción eliminará la cita permanentemente y no se podrá recuperar."
          onConfirm={() => void handleDelete()}
          onCancel={() => setToDelete(null)}
          loading={deleting}
        />
      )}
    </Layout>
  );
}
