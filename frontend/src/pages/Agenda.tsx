import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import Layout from "../components/Layout";
import { appointmentService, getErrorMessage } from "../services/api";
import type { Appointment } from "../types/appointment";

// ── Hours shown in the agenda grid (08:00 – 19:00) ───────────────────────────
const HOURS = Array.from({ length: 12 }, (_, i) => i + 8); // 8..19

function apptHour(iso: string): number {
  return new Date(iso).getHours();
}

function fmtHour(h: number): string {
  return `${String(h).padStart(2, "0")}:00`;
}

function fmtTime(iso: string): string {
  return new Date(iso).toLocaleTimeString("es-ES", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function fmtDateLabel(date: string): string {
  return new Date(date + "T12:00:00").toLocaleDateString("es-ES", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

// ── Status colors for appointment blocks ─────────────────────────────────────
const BLOCK_COLORS: Record<string, string> = {
  pendiente:  "bg-amber-50  border-amber-300  text-amber-800",
  confirmada: "bg-indigo-50 border-indigo-300 text-indigo-800",
  cancelada:  "bg-red-50    border-red-300    text-red-800",
  completada: "bg-teal-50   border-teal-300   text-teal-800",
};

const BLOCK_DOT: Record<string, string> = {
  pendiente:  "bg-amber-400",
  confirmada: "bg-indigo-500",
  cancelada:  "bg-red-400",
  completada: "bg-teal-500",
};

// ── Component ─────────────────────────────────────────────────────────────────

export default function Agenda() {
  const today = new Date().toISOString().slice(0, 10);
  const [selectedDate, setSelectedDate] = useState(today);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await appointmentService.getAll();
      setAppointments(data);
      setError(null);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  // Appointments for the selected date (any status except cancelled hidden optionally)
  const dayAppts = appointments.filter((a) =>
    a.appointmentDate.startsWith(selectedDate)
  );

  // Group by hour slot
  const byHour: Record<number, Appointment[]> = {};
  for (const h of HOURS) byHour[h] = [];
  for (const a of dayAppts) {
    const h = apptHour(a.appointmentDate);
    if (h >= HOURS[0] && h <= HOURS[HOURS.length - 1]) {
      byHour[h].push(a);
    }
  }

  const handlePrint = () => window.print();

  // Navigate between days
  const shiftDay = (delta: number) => {
    const d = new Date(selectedDate + "T12:00:00");
    d.setDate(d.getDate() + delta);
    setSelectedDate(d.toISOString().slice(0, 10));
  };

  return (
    <Layout>
      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between gap-4 mb-6 print:hidden">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Agenda del día</h1>
          <p className="text-sm text-gray-400 mt-0.5 capitalize">
            {fmtDateLabel(selectedDate)}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Date nav */}
          <button
            onClick={() => shiftDay(-1)}
            className="w-9 h-9 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 flex items-center justify-center text-gray-500 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </button>

          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="text-sm border border-gray-200 rounded-xl px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-300"
          />

          <button
            onClick={() => shiftDay(1)}
            className="w-9 h-9 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 flex items-center justify-center text-gray-500 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </button>

          <button
            onClick={() => setSelectedDate(today)}
            className="px-3 py-2 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-sm font-medium text-gray-600 transition-colors"
          >
            Hoy
          </button>

          {/* Print */}
          <button
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-sm transition-colors"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
            </svg>
            Imprimir PDF
          </button>
        </div>
      </div>

      {/* Print header (only shown when printing) */}
      <div className="hidden print:block mb-6">
        <h1 className="text-2xl font-bold">Agenda del día — {fmtDateLabel(selectedDate)}</h1>
        <p className="text-sm text-gray-500 mt-1">{dayAppts.length} cita{dayAppts.length !== 1 ? "s" : ""} programada{dayAppts.length !== 1 ? "s" : ""}</p>
      </div>

      {/* Error */}
      {error && (
        <div className="mb-4 flex items-center gap-3 bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm print:hidden">
          <span className="flex-1">{error}</span>
          <button onClick={() => setError(null)}>✕</button>
        </div>
      )}

      {/* Summary pills */}
      <div className="flex gap-3 mb-5 flex-wrap print:hidden">
        {[
          { label: "Total",      value: dayAppts.length,                                     color: "bg-gray-100 text-gray-700" },
          { label: "Pendientes", value: dayAppts.filter(a => a.status === "pendiente").length,  color: "bg-amber-100 text-amber-700" },
          { label: "Confirmadas",value: dayAppts.filter(a => a.status === "confirmada").length, color: "bg-indigo-100 text-indigo-700" },
          { label: "Completadas",value: dayAppts.filter(a => a.status === "completada").length, color: "bg-teal-100 text-teal-700" },
        ].map(({ label, value, color }) => (
          <span key={label} className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium ${color}`}>
            <span className="font-bold">{value}</span> {label}
          </span>
        ))}
      </div>

      {/* ── Time grid ──────────────────────────────────────────────────────── */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-24">
            <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {HOURS.map((h) => {
              const appts = byHour[h] ?? [];
              const isCurrentHour = new Date().getHours() === h && selectedDate === today;

              return (
                <div
                  key={h}
                  className={`flex min-h-[64px] ${isCurrentHour ? "bg-indigo-50/50" : ""}`}
                >
                  {/* Hour label */}
                  <div className="w-20 shrink-0 flex items-start justify-end pr-4 pt-4">
                    <span className={`text-xs font-semibold ${isCurrentHour ? "text-indigo-600" : "text-gray-400"}`}>
                      {fmtHour(h)}
                    </span>
                  </div>

                  {/* Divider line */}
                  <div className="w-px bg-gray-100 shrink-0 self-stretch" />

                  {/* Appointments */}
                  <div className="flex-1 px-4 py-2 flex flex-wrap gap-2 items-start">
                    {appts.length === 0 && isCurrentHour && (
                      <span className="text-xs text-indigo-400 italic pt-2">Hora actual</span>
                    )}
                    {appts.map((appt) => (
                      <Link
                        key={appt.id}
                        to={`/appointments/${appt.id}`}
                        className={`inline-flex flex-col gap-0.5 px-3 py-2 rounded-xl border text-xs font-medium shadow-sm hover:shadow-md transition-all min-w-[180px] max-w-xs ${BLOCK_COLORS[appt.status] ?? "bg-gray-50 border-gray-200 text-gray-700"}`}
                      >
                        <div className="flex items-center gap-1.5">
                          <span className={`w-2 h-2 rounded-full shrink-0 ${BLOCK_DOT[appt.status] ?? "bg-gray-400"}`} />
                          <span className="font-semibold truncate">{appt.patientName}</span>
                          <span className="ml-auto font-normal opacity-70 shrink-0">{fmtTime(appt.appointmentDate)}</span>
                        </div>
                        <span className="opacity-70 truncate pl-3.5">{appt.doctorName}</span>
                        {appt.durationMinutes && (
                          <span className="opacity-60 pl-3.5">{appt.durationMinutes} min</span>
                        )}
                      </Link>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {!loading && dayAppts.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 text-center border-t border-gray-50">
            <div className="w-14 h-14 bg-indigo-50 rounded-2xl flex items-center justify-center mb-4">
              <svg className="w-7 h-7 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <p className="text-sm font-semibold text-gray-900 mb-1">Sin citas para este día</p>
            <p className="text-sm text-gray-400 mb-4">No hay citas agendadas para la fecha seleccionada.</p>
            <Link
              to="/appointments/new"
              className="inline-flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-4 py-2 rounded-xl transition-colors"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
              </svg>
              Agendar cita
            </Link>
          </div>
        )}
      </div>

      {/* Print: appointment list */}
      <div className="hidden print:block mt-6">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="border-b-2 border-gray-300">
              <th className="text-left py-2 pr-4">Hora</th>
              <th className="text-left py-2 pr-4">Paciente</th>
              <th className="text-left py-2 pr-4">Doctor</th>
              <th className="text-left py-2 pr-4">Motivo</th>
              <th className="text-left py-2">Estado</th>
            </tr>
          </thead>
          <tbody>
            {[...dayAppts].sort((a, b) =>
              new Date(a.appointmentDate).getTime() - new Date(b.appointmentDate).getTime()
            ).map((a) => (
              <tr key={a.id} className="border-b border-gray-100">
                <td className="py-2 pr-4 font-medium">{fmtTime(a.appointmentDate)}</td>
                <td className="py-2 pr-4">{a.patientName}</td>
                <td className="py-2 pr-4">{a.doctorName}</td>
                <td className="py-2 pr-4 text-gray-600">{a.reason}</td>
                <td className="py-2 capitalize">{a.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Layout>
  );
}
