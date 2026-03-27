import { useState } from "react";

interface Props {
  onConfirm: (reason: string) => void;
  onCancel: () => void;
  loading?: boolean;
}

export default function CancelModal({ onConfirm, onCancel, loading }: Props) {
  const [reason, setReason] = useState("");
  const maxLen = 300;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onCancel}
      />

      {/* Panel */}
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
        {/* Header */}
        <div className="px-6 pt-6 pb-4 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center shrink-0">
              <svg className="w-5 h-5 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
              </svg>
            </div>
            <div>
              <h2 className="text-base font-bold text-gray-900">Cancelar cita</h2>
              <p className="text-xs text-gray-400 mt-0.5">Indica el motivo de cancelación</p>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="px-6 py-5">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Motivo de cancelación
          </label>
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value.slice(0, maxLen))}
            placeholder="Ej. Paciente canceló por emergencia personal…"
            rows={4}
            className="w-full rounded-xl border border-gray-200 px-3.5 py-3 text-sm text-gray-800 resize-none focus:outline-none focus:ring-2 focus:ring-red-300 focus:border-transparent transition"
          />
          <div className={`text-right text-xs mt-1 ${reason.length >= maxLen * 0.9 ? "text-amber-500" : "text-gray-400"}`}>
            {reason.length}/{maxLen}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 pb-6 flex gap-3 justify-end">
          <button
            onClick={onCancel}
            disabled={loading}
            className="px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors disabled:opacity-50"
          >
            Volver
          </button>
          <button
            onClick={() => onConfirm(reason.trim())}
            disabled={loading}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-red-500 hover:bg-red-600 text-white text-sm font-semibold shadow-sm transition-colors disabled:opacity-50"
          >
            {loading && (
              <div className="w-4 h-4 border-2 border-white/60 border-t-white rounded-full animate-spin" />
            )}
            Confirmar cancelación
          </button>
        </div>
      </div>
    </div>
  );
}
