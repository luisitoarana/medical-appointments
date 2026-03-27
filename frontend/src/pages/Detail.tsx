import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import Layout from "../components/Layout";
import StatusBadge from "../components/StatusBadge";
import ConfirmModal from "../components/ConfirmModal";
import CancelModal from "../components/CancelModal";
import { appointmentService, getErrorMessage } from "../services/api";
import { useAuth } from "../context/AuthContext";
import type { Appointment, AppointmentStatus } from "../types/appointment";

const STAFF_ROLES = ["admin", "medico", "enfermera", "recepcionista"];

// ── Detail field row ──────────────────────────────────────────────────────────

function DetailRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="py-4 sm:grid sm:grid-cols-3 sm:gap-4">
      <dt className="text-sm font-medium text-gray-500">{label}</dt>
      <dd className="mt-1 text-sm text-gray-900 sm:col-span-2 sm:mt-0">
        {value}
      </dd>
    </div>
  );
}

// ── Component ─────────────────────────────────────────────────────────────────

export default function AppointmentDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const isStaff = STAFF_ROLES.includes(user?.role ?? "");

  const [appointment, setAppointment] = useState<Appointment | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showDelete, setShowDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [statusLoading, setStatusLoading] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelLoading, setCancelLoading] = useState(false);
  const [savingNotes, setSavingNotes] = useState(false);
  const [notes, setNotes] = useState("");

  // ── Fetch ──────────────────────────────────────────────────────────────────
  useEffect(() => {
    if (!id) return;
    void (async () => {
      try {
        const data = await appointmentService.getById(id);
        setAppointment(data);
        setNotes(data.internalNotes ?? "");
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  // ── Delete ─────────────────────────────────────────────────────────────────
  const handleDelete = async () => {
    if (!id) return;
    setDeleting(true);
    try {
      await appointmentService.remove(id);
      navigate("/");
    } catch (err) {
      setError(getErrorMessage(err));
      setDeleting(false);
      setShowDelete(false);
    }
  };

  // ── Status change ──────────────────────────────────────────────────────────
  const handleStatusChange = async (status: AppointmentStatus) => {
    if (status === "cancelada") {
      setShowCancelModal(true);
      return;
    }
    if (!id || !appointment) return;
    setStatusLoading(true);
    try {
      const updated = await appointmentService.updateStatus(id, status);
      setAppointment(updated);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setStatusLoading(false);
    }
  };

  // ── Confirm cancellation with reason ──────────────────────────────────────
  const handleCancelConfirm = async (reason: string) => {
    if (!id) return;
    setCancelLoading(true);
    try {
      const updated = await appointmentService.updateStatus(id, "cancelada", reason || undefined);
      setAppointment(updated);
      setShowCancelModal(false);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setCancelLoading(false);
    }
  };

  // ── Save internal notes ────────────────────────────────────────────────────
  const handleSaveNotes = async () => {
    if (!id) return;
    setSavingNotes(true);
    try {
      const updated = await appointmentService.update(id, { internalNotes: notes });
      setAppointment(updated);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSavingNotes(false);
    }
  };

  // ── Date formatter ─────────────────────────────────────────────────────────
  const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString("es-ES", {
      weekday: "long",
      day: "2-digit",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <Layout>
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-gray-400 mb-6">
        <Link to="/" className="hover:text-gray-600 transition-colors">
          Dashboard
        </Link>
        <span>/</span>
        <span className="text-gray-700 font-medium">Detalle de cita</span>
      </nav>

      {/* Loading */}
      {loading && (
        <div className="flex items-center justify-center py-24">
          <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
        </div>
      )}

      {/* Error state */}
      {!loading && error && !appointment && (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-14 h-14 bg-red-100 rounded-full flex items-center justify-center mb-4">
            <svg className="w-6 h-6 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h3 className="text-sm font-semibold text-gray-900 mb-1">Cita no encontrada</h3>
          <p className="text-sm text-gray-400 mb-4">{error}</p>
          <Link to="/" className="text-sm font-medium text-indigo-600 hover:text-indigo-700">
            ← Volver al dashboard
          </Link>
        </div>
      )}

      {/* Content */}
      {!loading && appointment && (
        <div className="max-w-3xl space-y-6">
          {/* Inline API error */}
          {error && (
            <div className="flex items-center gap-3 bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm">
              <span>{error}</span>
              <button onClick={() => setError(null)} className="ml-auto text-red-400 hover:text-red-600">✕</button>
            </div>
          )}

          {/* Header card */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="px-6 py-5 border-b border-gray-100 flex items-start justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-lg shrink-0">
                  {appointment.patientName.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h1 className="text-xl font-bold text-gray-900">{appointment.patientName}</h1>
                  <p className="text-sm text-gray-500">{appointment.doctorName}</p>
                </div>
              </div>
              <StatusBadge status={appointment.status} size="md" />
            </div>

            {/* Fields */}
            <dl className="divide-y divide-gray-100 px-6">
              <DetailRow label="Paciente"     value={appointment.patientName} />
              <DetailRow label="Doctor"       value={appointment.doctorName} />
              {appointment.specialtyId && (
                <DetailRow label="Especialidad" value={
                  <span className="inline-flex items-center gap-1.5 text-indigo-700 font-medium">
                    {appointment.specialtyId}
                  </span>
                } />
              )}
              <DetailRow
                label="Fecha de cita"
                value={formatDate(appointment.appointmentDate)}
              />
              {appointment.durationMinutes && (
                <DetailRow label="Duración" value={`${appointment.durationMinutes} minutos`} />
              )}
              <DetailRow
                label="Motivo"
                value={<span className="whitespace-pre-line">{appointment.reason}</span>}
              />
              {appointment.cancellationReason && (
                <DetailRow
                  label="Motivo de cancelación"
                  value={
                    <span className="text-red-600 whitespace-pre-line">
                      {appointment.cancellationReason}
                    </span>
                  }
                />
              )}
              <DetailRow
                label="Estado"
                value={
                  isStaff ? (
                    <div className="flex items-center gap-3 flex-wrap">
                      <StatusBadge status={appointment.status} />
                      <div className="flex items-center gap-2">
                        <select
                          value={appointment.status}
                          disabled={statusLoading}
                          onChange={(e) =>
                            void handleStatusChange(e.target.value as AppointmentStatus)
                          }
                          className="text-sm border border-gray-200 rounded-lg px-2.5 py-1.5 text-gray-600 focus:outline-none focus:ring-2 focus:ring-indigo-400 disabled:opacity-50 bg-white cursor-pointer"
                        >
                          <option value="pendiente">Pendiente</option>
                          <option value="confirmada">Confirmada</option>
                          <option value="cancelada">Cancelada</option>
                          <option value="completada">Completada</option>
                        </select>
                        {statusLoading && (
                          <div className="w-4 h-4 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin" />
                        )}
                      </div>
                    </div>
                  ) : (
                    <StatusBadge status={appointment.status} />
                  )
                }
              />
              <DetailRow
                label="Creada el"
                value={formatDate(appointment.createdAt)}
              />
            </dl>
          </div>

          {/* Internal notes — staff only */}
          {isStaff && (
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2">
                <svg className="w-4 h-4 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
                <h2 className="text-sm font-bold text-gray-900">Notas internas</h2>
                <span className="text-xs text-gray-400 ml-1">(solo staff)</span>
              </div>
              <div className="px-6 py-4">
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Añade observaciones clínicas, instrucciones internas..."
                  rows={4}
                  className="w-full rounded-xl border border-gray-200 px-3.5 py-3 text-sm text-gray-800 resize-none focus:outline-none focus:ring-2 focus:ring-indigo-300 transition"
                />
                <div className="flex justify-end mt-3">
                  <button
                    onClick={() => void handleSaveNotes()}
                    disabled={savingNotes || notes === (appointment.internalNotes ?? "")}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-sm transition-colors disabled:opacity-40"
                  >
                    {savingNotes && (
                      <div className="w-3.5 h-3.5 border-2 border-white/60 border-t-white rounded-full animate-spin" />
                    )}
                    Guardar notas
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Action buttons */}
          <div className="flex items-center gap-3 flex-wrap">
            <button
              onClick={() => navigate("/")}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
              </svg>
              Volver
            </button>

            {isStaff && (
              <Link
                to={`/appointments/${appointment.id}/edit`}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium shadow-sm"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
                Editar cita
              </Link>
            )}

            {/* Mark complete (staff only, if not already done/cancelled) */}
            {isStaff && appointment.status !== "completada" && appointment.status !== "cancelada" && (
              <button
                onClick={() => void handleStatusChange("completada")}
                disabled={statusLoading}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-sm font-medium shadow-sm disabled:opacity-50"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Completar cita
              </button>
            )}

            <button
              onClick={() => setShowDelete(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 text-sm font-medium"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
              Eliminar cita
            </button>
          </div>
        </div>
      )}

      {/* Confirm delete modal */}
      {showDelete && (
        <ConfirmModal
          title="¿Eliminar esta cita?"
          message="Esta acción es irreversible. La cita será eliminada permanentemente del sistema."
          onConfirm={() => void handleDelete()}
          onCancel={() => setShowDelete(false)}
          loading={deleting}
        />
      )}

      {/* Cancel with reason modal */}
      {showCancelModal && (
        <CancelModal
          onConfirm={(reason) => void handleCancelConfirm(reason)}
          onCancel={() => setShowCancelModal(false)}
          loading={cancelLoading}
        />
      )}
    </Layout>
  );
}
