import { useEffect, useState, useCallback } from "react";
import Layout from "../components/Layout";
import ConfirmModal from "../components/ConfirmModal";
import { userService, getErrorMessage } from "../services/api";
import type { SystemUser, UserRole } from "../services/api";
import { useAuth } from "../context/AuthContext";

// ── Role config ───────────────────────────────────────────────────────────────

const ROLE_CONFIG: Record<UserRole, { label: string; color: string; bg: string; dot: string }> = {
  admin:          { label: "Administrador",  color: "text-violet-700",  bg: "bg-violet-50  ring-violet-600/20",  dot: "bg-violet-500" },
  medico:         { label: "Médico",         color: "text-sky-700",     bg: "bg-sky-50     ring-sky-600/20",     dot: "bg-sky-500" },
  enfermera:      { label: "Enfermera",      color: "text-rose-700",    bg: "bg-rose-50    ring-rose-600/20",    dot: "bg-rose-500" },
  recepcionista:  { label: "Recepcionista",  color: "text-amber-700",   bg: "bg-amber-50   ring-amber-600/20",   dot: "bg-amber-500" },
  paciente:       { label: "Paciente",       color: "text-gray-600",    bg: "bg-gray-100   ring-gray-400/20",    dot: "bg-gray-400" },
};

const AVATAR_COLORS = [
  "bg-violet-100 text-violet-700",
  "bg-sky-100 text-sky-700",
  "bg-emerald-100 text-emerald-700",
  "bg-rose-100 text-rose-700",
  "bg-amber-100 text-amber-700",
  "bg-indigo-100 text-indigo-700",
];
const avatarColor = (name: string) => AVATAR_COLORS[name.charCodeAt(0) % AVATAR_COLORS.length];

function RoleBadge({ role }: { role: UserRole }) {
  const cfg = ROLE_CONFIG[role];
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold ring-1 ring-inset ${cfg.bg} ${cfg.color}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
      {cfg.label}
    </span>
  );
}

// ── Form defaults ─────────────────────────────────────────────────────────────

interface FormState {
  name: string;
  username: string;
  password: string;
  role: UserRole;
}

const EMPTY_FORM: FormState = { name: "", username: "", password: "", role: "recepcionista" };

// ── Component ─────────────────────────────────────────────────────────────────

type FilterRole = "all" | UserRole;

export default function Users() {
  const { user: me } = useAuth();
  const isAdmin = me?.role === "admin";

  const [users, setUsers] = useState<SystemUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toDelete, setToDelete] = useState<SystemUser | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState<Partial<FormState>>({});
  const [submitting, setSubmitting] = useState(false);
  const [formApiError, setFormApiError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [filterRole, setFilterRole] = useState<FilterRole>("all");

  const load = useCallback(async () => {
    try {
      setError(null);
      const data = await userService.getAll();
      setUsers(data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  // ── Stats ──────────────────────────────────────────────────────────────────
  const staffRoles: UserRole[] = ["admin", "medico", "enfermera", "recepcionista"];
  const staff = users.filter((u) => staffRoles.includes(u.role));
  const patients = users.filter((u) => u.role === "paciente");

  // ── Filter ─────────────────────────────────────────────────────────────────
  const filtered = users.filter((u) => {
    const matchRole = filterRole === "all" || u.role === filterRole;
    const q = search.toLowerCase();
    const matchSearch =
      !q ||
      u.name.toLowerCase().includes(q) ||
      u.username.toLowerCase().includes(q) ||
      ROLE_CONFIG[u.role].label.toLowerCase().includes(q);
    return matchRole && matchSearch;
  });

  // ── Create user ────────────────────────────────────────────────────────────
  const validateForm = (): boolean => {
    const errs: Partial<FormState> = {};
    if (!form.name.trim()) errs.name = "Requerido";
    if (!form.username.trim()) errs.username = "Requerido";
    else if (form.username.includes(" ")) errs.username = "Sin espacios";
    else if (form.username.length < 3) errs.username = "Mínimo 3 caracteres";
    if (!form.password) errs.password = "Requerido";
    else if (form.password.length < 4) errs.password = "Mínimo 4 caracteres";
    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormApiError(null);
    if (!validateForm()) return;
    setSubmitting(true);
    try {
      const created = await userService.create({
        name: form.name.trim(),
        username: form.username.trim().toLowerCase(),
        password: form.password,
        role: form.role,
      });
      setUsers((prev) => [created, ...prev]);
      setForm(EMPTY_FORM);
      setShowForm(false);
    } catch (err) {
      setFormApiError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  // ── Delete ─────────────────────────────────────────────────────────────────
  const handleDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await userService.remove(toDelete.id);
      setUsers((prev) => prev.filter((u) => u.id !== toDelete.id));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setDeleting(false);
      setToDelete(null);
    }
  };

  const fmtDate = (iso: string) =>
    new Date(iso).toLocaleDateString("es-ES", {
      day: "2-digit", month: "short", year: "numeric",
    });

  const inputBase =
    "w-full text-sm text-gray-900 placeholder-gray-400 bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white focus:border-transparent transition-all";

  return (
    <Layout searchValue={search} onSearchChange={setSearch}>
      {/* Header */}
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center">
            <svg className="w-5 h-5 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Gestión de usuarios</h1>
            <p className="text-sm text-gray-400">{users.length} usuario{users.length !== 1 ? "s" : ""} registrados</p>
          </div>
        </div>
        {isAdmin && (
          <button
            onClick={() => { setShowForm(true); setFormApiError(null); setFormErrors({}); setForm(EMPTY_FORM); }}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-4 py-2.5 rounded-xl shadow-sm transition-colors"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
            Nuevo usuario
          </button>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        {(["admin","medico","enfermera","recepcionista"] as UserRole[]).map((role) => {
          const count = users.filter((u) => u.role === role).length;
          const cfg = ROLE_CONFIG[role];
          return (
            <button
              key={role}
              onClick={() => setFilterRole(filterRole === role ? "all" : role)}
              className={`p-4 rounded-2xl border text-left transition-all ${
                filterRole === role
                  ? "border-indigo-300 bg-indigo-50 shadow-sm"
                  : "border-gray-100 bg-white hover:border-gray-200 shadow-sm"
              }`}
            >
              <p className={`text-2xl font-bold ${cfg.color}`}>{count}</p>
              <p className="text-xs text-gray-400 mt-0.5">{cfg.label}{count !== 1 ? "s" : ""}</p>
            </button>
          );
        })}
      </div>

      {/* Patient count banner */}
      <div className="bg-gray-50 border border-gray-100 rounded-2xl px-5 py-3.5 mb-5 flex items-center gap-3">
        <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center shrink-0">
          <svg className="w-4 h-4 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
        </div>
        <div>
          <span className="text-sm font-semibold text-gray-700">{patients.length} paciente{patients.length !== 1 ? "s" : ""}</span>
          <span className="text-sm text-gray-400"> registrados en la aplicación móvil</span>
        </div>
        <button
          onClick={() => setFilterRole(filterRole === "paciente" ? "all" : "paciente")}
          className="ml-auto text-xs font-medium text-indigo-600 hover:text-indigo-700"
        >
          {filterRole === "paciente" ? "Ver todos" : "Ver pacientes"}
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="mb-4 flex items-center gap-3 bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm">
          <span className="flex-1">{error}</span>
          <button onClick={() => setError(null)} className="text-red-400 hover:text-red-600">✕</button>
        </div>
      )}

      {/* Create user modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm" onClick={() => setShowForm(false)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 z-10">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-bold text-gray-900">Nuevo usuario</h3>
              <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600">✕</button>
            </div>

            {formApiError && (
              <div className="mb-4 flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 rounded-xl px-3 py-2.5 text-sm">
                <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {formApiError}
              </div>
            )}

            <form onSubmit={(e) => void handleCreate(e)} noValidate>
              <div className="space-y-4">
                {/* Name */}
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5">Nombre completo *</label>
                  <input
                    value={form.name}
                    onChange={(e) => { setForm((p) => ({ ...p, name: e.target.value })); setFormErrors((p) => ({ ...p, name: undefined })); }}
                    placeholder="Ej: Dr. Juan Pérez"
                    className={`${inputBase} ${formErrors.name ? "border-red-400 bg-red-50" : ""}`}
                  />
                  {formErrors.name && <p className="mt-1 text-xs text-red-600">{formErrors.name}</p>}
                </div>

                {/* Username */}
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5">Usuario *</label>
                  <input
                    value={form.username}
                    onChange={(e) => { setForm((p) => ({ ...p, username: e.target.value })); setFormErrors((p) => ({ ...p, username: undefined })); }}
                    placeholder="Ej: dr.juan"
                    autoComplete="off"
                    className={`${inputBase} ${formErrors.username ? "border-red-400 bg-red-50" : ""}`}
                  />
                  {formErrors.username && <p className="mt-1 text-xs text-red-600">{formErrors.username}</p>}
                </div>

                {/* Role */}
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5">Rol</label>
                  <select
                    value={form.role}
                    onChange={(e) => setForm((p) => ({ ...p, role: e.target.value as UserRole }))}
                    className={`${inputBase} cursor-pointer`}
                  >
                    <option value="recepcionista">Recepcionista</option>
                    <option value="enfermera">Enfermera / Enfermero</option>
                    <option value="medico">Médico</option>
                    <option value="admin">Administrador</option>
                  </select>
                </div>

                {/* Password */}
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5">Contraseña *</label>
                  <input
                    type="password"
                    value={form.password}
                    onChange={(e) => { setForm((p) => ({ ...p, password: e.target.value })); setFormErrors((p) => ({ ...p, password: undefined })); }}
                    placeholder="Mínimo 4 caracteres"
                    autoComplete="new-password"
                    className={`${inputBase} ${formErrors.password ? "border-red-400 bg-red-50" : ""}`}
                  />
                  {formErrors.password && <p className="mt-1 text-xs text-red-600">{formErrors.password}</p>}
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold shadow-sm disabled:opacity-50 transition-colors"
                >
                  {submitting ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                      </svg>
                      Crear usuario
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Users table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {/* Role filter tabs */}
        <div className="px-6 py-3 border-b border-gray-50 flex items-center gap-2 flex-wrap">
          {(["all","admin","medico","enfermera","recepcionista","paciente"] as (FilterRole)[]).map((r) => {
            const count = r === "all" ? users.length : users.filter((u) => u.role === r).length;
            const label = r === "all" ? "Todos" : ROLE_CONFIG[r as UserRole].label + "s";
            return (
              <button
                key={r}
                onClick={() => setFilterRole(r)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  filterRole === r
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "text-gray-500 hover:bg-gray-50"
                }`}
              >
                {label}
                <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                  filterRole === r ? "bg-indigo-500 text-white" : "bg-gray-100 text-gray-500"
                }`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Loading */}
        {loading && (
          <div className="divide-y divide-gray-50">
            {[1,2,3].map((n) => (
              <div key={n} className="px-6 py-4 flex gap-4 animate-pulse">
                <div className="w-10 h-10 bg-gray-100 rounded-full shrink-0" />
                <div className="flex-1 space-y-2 py-1">
                  <div className="h-3 bg-gray-100 rounded w-1/4" />
                  <div className="h-3 bg-gray-50 rounded w-1/3" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Empty */}
        {!loading && filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-14 h-14 bg-gray-50 rounded-2xl flex items-center justify-center mb-4">
              <svg className="w-7 h-7 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
            <p className="text-sm font-semibold text-gray-600 mb-1">Sin usuarios</p>
            <p className="text-sm text-gray-400">
              {search ? "No hay resultados para esa búsqueda." : "No hay usuarios en esta categoría."}
            </p>
          </div>
        )}

        {/* Table */}
        {!loading && filtered.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs font-semibold text-gray-400 uppercase tracking-wider bg-gray-50/60">
                  <th className="px-6 py-3.5">Usuario</th>
                  <th className="px-4 py-3.5 hidden sm:table-cell">Nombre de usuario</th>
                  <th className="px-4 py-3.5">Rol</th>
                  <th className="px-4 py-3.5 hidden md:table-cell">Registrado</th>
                  {isAdmin && <th className="px-4 py-3.5 text-right">Acciones</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.map((u) => (
                  <tr key={u.id} className="hover:bg-indigo-50/20 transition-colors group">
                    {/* Name + avatar */}
                    <td className="px-6 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm shrink-0 ${avatarColor(u.name)}`}>
                          {u.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900">{u.name}</p>
                          {u.id === me?.id && (
                            <span className="text-[10px] text-indigo-500 font-semibold">Tú</span>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* Username */}
                    <td className="px-4 py-3.5 text-gray-500 hidden sm:table-cell font-mono text-xs">
                      @{u.username}
                    </td>

                    {/* Role badge */}
                    <td className="px-4 py-3.5">
                      <RoleBadge role={u.role} />
                    </td>

                    {/* Date */}
                    <td className="px-4 py-3.5 text-gray-400 text-xs hidden md:table-cell">
                      {fmtDate(u.createdAt)}
                    </td>

                    {/* Actions */}
                    {isAdmin && (
                      <td className="px-4 py-3.5">
                        <div className="flex justify-end opacity-0 group-hover:opacity-100 transition-opacity">
                          {u.id !== me?.id && (
                            <button
                              onClick={() => setToDelete(u)}
                              title="Eliminar usuario"
                              className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                            >
                              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            </button>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!loading && filtered.length > 0 && (
          <div className="px-6 py-3 border-t border-gray-50 flex items-center justify-between">
            <span className="text-xs text-gray-400">
              {filtered.length} usuario{filtered.length !== 1 ? "s" : ""}
              {" "}·{" "}
              {staff.length} personal · {patients.length} paciente{patients.length !== 1 ? "s" : ""}
            </span>
          </div>
        )}
      </div>

      {toDelete && (
        <ConfirmModal
          title={`¿Eliminar a ${toDelete.name}?`}
          message={`Se eliminará permanentemente la cuenta de ${toDelete.name} (@${toDelete.username}). Esta acción no se puede deshacer.`}
          onConfirm={() => void handleDelete()}
          onCancel={() => setToDelete(null)}
          loading={deleting}
        />
      )}
    </Layout>
  );
}
