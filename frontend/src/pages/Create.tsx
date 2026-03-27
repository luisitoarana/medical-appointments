import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Layout from "../components/Layout";
import { appointmentService, getErrorMessage } from "../services/api";
import type {
  AppointmentStatus,
  CreateAppointmentDto,
} from "../types/appointment";

// ── Form types ────────────────────────────────────────────────────────────────

interface FormFields {
  patientName: string;
  doctorName: string;
  appointmentDate: string;
  reason: string;
  status: AppointmentStatus;
}

interface FormErrors {
  patientName?: string;
  doctorName?: string;
  appointmentDate?: string;
  reason?: string;
}

const EMPTY: FormFields = {
  patientName: "",
  doctorName: "",
  appointmentDate: "",
  reason: "",
  status: "pendiente",
};

function validate(f: FormFields): FormErrors {
  const e: FormErrors = {};
  if (!f.patientName.trim()) e.patientName = "El nombre del paciente es obligatorio.";
  else if (f.patientName.trim().length > 100) e.patientName = "Máximo 100 caracteres.";
  if (!f.doctorName.trim()) e.doctorName = "El nombre del doctor es obligatorio.";
  else if (f.doctorName.trim().length > 100) e.doctorName = "Máximo 100 caracteres.";
  if (!f.appointmentDate) e.appointmentDate = "La fecha de la cita es obligatoria.";
  if (!f.reason.trim()) e.reason = "El motivo de la cita es obligatorio.";
  else if (f.reason.trim().length > 500) e.reason = "Máximo 500 caracteres.";
  return e;
}

// ── Inline icons ──────────────────────────────────────────────────────────────

const IcUser = () => (
  <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
  </svg>
);
const IcDoctor = () => (
  <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
  </svg>
);
const IcCalendar = () => (
  <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
  </svg>
);
const IcNote = () => (
  <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
  </svg>
);
const IcStatus = () => (
  <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);
const IcArrowLeft = () => (
  <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
  </svg>
);

// ── Field wrapper ─────────────────────────────────────────────────────────────

interface FieldProps {
  label: string;
  icon: React.ReactNode;
  error?: string;
  required?: boolean;
  children: React.ReactNode;
  hint?: string;
}

function Field({ label, icon, error, required, children, hint }: FieldProps) {
  return (
    <div>
      <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
        <span className="w-4 h-4 text-indigo-500">{icon}</span>
        {label}
        {required && <span className="text-red-500 ml-0.5">*</span>}
      </label>
      {children}
      {error ? (
        <p className="mt-1.5 text-xs text-red-600 flex items-center gap-1">
          <svg className="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          {error}
        </p>
      ) : hint ? (
        <p className="mt-1 text-xs text-gray-400">{hint}</p>
      ) : null}
    </div>
  );
}

// ── Component ─────────────────────────────────────────────────────────────────

export default function AppointmentForm() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);

  const [form, setForm] = useState<FormFields>(EMPTY);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [loadingData, setLoadingData] = useState(isEdit);
  const [apiError, setApiError] = useState<string | null>(null);

  useEffect(() => {
    if (!isEdit || !id) return;
    void (async () => {
      try {
        const appt = await appointmentService.getById(id);
        setForm({
          patientName: appt.patientName,
          doctorName: appt.doctorName,
          appointmentDate: appt.appointmentDate ? appt.appointmentDate.slice(0, 16) : "",
          reason: appt.reason,
          status: appt.status,
        });
      } catch (err) {
        setApiError(getErrorMessage(err));
      } finally {
        setLoadingData(false);
      }
    })();
  }, [id, isEdit]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (name in errors) setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleSubmit = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    setApiError(null);
    const errs = validate(form);
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setSubmitting(true);
    try {
      const dto: CreateAppointmentDto = {
        patientName: form.patientName.trim(),
        doctorName: form.doctorName.trim(),
        appointmentDate: new Date(form.appointmentDate).toISOString(),
        reason: form.reason.trim(),
      };
      if (isEdit && id) {
        await appointmentService.update(id, { ...dto, status: form.status });
      } else {
        await appointmentService.create(dto);
      }
      navigate("/");
    } catch (err) {
      setApiError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const inputBase =
    "w-full text-sm text-gray-900 placeholder-gray-400 bg-gray-50 border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white focus:border-transparent transition-all";
  const inputOk = "border-gray-200 hover:border-gray-300";
  const inputErr = "border-red-400 bg-red-50 focus:ring-red-400";

  if (loadingData) {
    return (
      <Layout>
        <div className="flex items-center justify-center py-32">
          <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-gray-400 mb-6">
        <button
          onClick={() => navigate("/")}
          className="hover:text-gray-600 transition-colors flex items-center gap-1"
        >
          <span className="w-3.5 h-3.5"><IcArrowLeft /></span>
          Dashboard
        </button>
        <span className="text-gray-300">/</span>
        <span className="text-gray-700 font-medium">
          {isEdit ? "Editar cita" : "Nueva cita"}
        </span>
      </nav>

      <div className="max-w-3xl">
        {/* Page header */}
        <div className="bg-gradient-to-r from-indigo-600 to-violet-600 rounded-2xl px-7 py-6 mb-6 shadow-md relative overflow-hidden">
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-1">
              <div className="w-9 h-9 bg-white/20 rounded-xl flex items-center justify-center">
                <span className="w-5 h-5 text-white">
                  {isEdit ? <IcNote /> : <IcCalendar />}
                </span>
              </div>
              <h1 className="text-white text-xl font-bold">
                {isEdit ? "Editar cita médica" : "Nueva cita médica"}
              </h1>
            </div>
            <p className="text-indigo-200 text-sm mt-1">
              {isEdit
                ? "Modifica los datos de la cita seleccionada."
                : "Completa el formulario para agendar una nueva cita."}
            </p>
          </div>
          <div className="absolute -top-8 -right-8 w-40 h-40 bg-white/10 rounded-full pointer-events-none" />
          <div className="absolute bottom-0 right-28 w-20 h-20 bg-white/5 rounded-full pointer-events-none" />
        </div>

        {/* API error */}
        {apiError && (
          <div className="mb-4 flex items-center gap-3 bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm">
            <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="flex-1">{apiError}</span>
            <button onClick={() => setApiError(null)} className="text-red-400 hover:text-red-600">✕</button>
          </div>
        )}

        {/* Form card */}
        <form onSubmit={(e) => void handleSubmit(e)} noValidate>
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">

            {/* Section: Patient & Doctor */}
            <div className="px-7 py-5 border-b border-gray-50">
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4">
                Información de la cita
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <Field
                  label="Paciente"
                  icon={<IcUser />}
                  error={errors.patientName}
                  required
                >
                  <input
                    type="text"
                    name="patientName"
                    value={form.patientName}
                    onChange={handleChange}
                    placeholder="Ej: María González"
                    autoComplete="off"
                    className={`${inputBase} ${errors.patientName ? inputErr : inputOk}`}
                  />
                </Field>

                <Field
                  label="Doctor"
                  icon={<IcDoctor />}
                  error={errors.doctorName}
                  required
                >
                  <input
                    type="text"
                    name="doctorName"
                    value={form.doctorName}
                    onChange={handleChange}
                    placeholder="Ej: Dr. Carlos Pérez"
                    autoComplete="off"
                    className={`${inputBase} ${errors.doctorName ? inputErr : inputOk}`}
                  />
                </Field>

                <Field
                  label="Fecha y hora"
                  icon={<IcCalendar />}
                  error={errors.appointmentDate}
                  required
                >
                  <input
                    type="datetime-local"
                    name="appointmentDate"
                    value={form.appointmentDate}
                    onChange={handleChange}
                    className={`${inputBase} ${errors.appointmentDate ? inputErr : inputOk}`}
                  />
                </Field>

                {isEdit && (
                  <Field label="Estado" icon={<IcStatus />}>
                    <select
                      name="status"
                      value={form.status}
                      onChange={handleChange}
                      className={`${inputBase} ${inputOk} cursor-pointer`}
                    >
                      <option value="pendiente">Pendiente</option>
                      <option value="confirmada">Confirmada</option>
                      <option value="cancelada">Cancelada</option>
                      <option value="completada">Completada</option>
                    </select>
                  </Field>
                )}
              </div>
            </div>

            {/* Section: Reason */}
            <div className="px-7 py-5 border-b border-gray-50">
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4">
                Motivo de la consulta
              </p>
              <Field
                label="Descripción"
                icon={<IcNote />}
                error={errors.reason}
                required
              >
                <textarea
                  name="reason"
                  value={form.reason}
                  onChange={handleChange}
                  placeholder="Describe brevemente el motivo de la cita médica..."
                  rows={4}
                  className={`resize-none ${inputBase} ${errors.reason ? inputErr : inputOk}`}
                />
                <div className="flex justify-end mt-1">
                  <span className={`text-xs ${form.reason.length > 450 ? "text-amber-500" : "text-gray-400"}`}>
                    {form.reason.length}/500
                  </span>
                </div>
              </Field>
            </div>

            {/* Preview strip */}
            {(form.patientName || form.doctorName) && (
              <div className="px-7 py-4 bg-indigo-50/50 border-b border-gray-50">
                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Vista previa</p>
                <div className="flex items-center gap-3">
                  {form.patientName && (
                    <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-sm shrink-0">
                      {form.patientName.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div>
                    {form.patientName && (
                      <p className="text-sm font-semibold text-gray-900">{form.patientName}</p>
                    )}
                    {form.doctorName && (
                      <p className="text-xs text-gray-500">{form.doctorName}</p>
                    )}
                    {form.appointmentDate && (
                      <p className="text-xs text-indigo-600 mt-0.5">
                        {new Date(form.appointmentDate).toLocaleDateString("es-ES", {
                          weekday: "long",
                          day: "2-digit",
                          month: "long",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    )}
                  </div>
                  <div className="ml-auto">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-600/20">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                      Pendiente
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="px-7 py-5 flex items-center gap-3">
              <button
                type="button"
                onClick={() => navigate("/")}
                disabled={submitting}
                className="px-5 py-2.5 rounded-xl border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50 hover:border-gray-300 disabled:opacity-50 transition-all"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-sm disabled:opacity-50 transition-all"
              >
                {submitting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    {isEdit ? "Guardando..." : "Creando..."}
                  </>
                ) : (
                  <>
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      {isEdit
                        ? <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        : <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                      }
                    </svg>
                    {isEdit ? "Guardar cambios" : "Crear cita"}
                  </>
                )}
              </button>
              <p className="ml-auto text-xs text-gray-400">
                <span className="text-red-500">*</span> Campos obligatorios
              </p>
            </div>
          </div>
        </form>
      </div>
    </Layout>
  );
}
