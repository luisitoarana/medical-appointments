import { Response } from "express";
import { validationResult } from "express-validator";
import * as service from "../services/appointment.service";
import { AppointmentStatus } from "../models/appointment.model";
import type { AuthRequest } from "../middleware/auth.middleware";

const VALID_STATUSES: AppointmentStatus[] = [
  "pendiente",
  "confirmada",
  "cancelada",
  "completada",
];

const STAFF_ROLES = ["admin", "medico", "enfermera", "recepcionista"];

/** Returns true if the requesting user is staff (not a regular patient) */
function isStaff(req: AuthRequest): boolean {
  return STAFF_ROLES.includes(req.user?.role ?? "");
}

/** GET /appointments — staff sees all; paciente sees only their own */
export const getAppointments = (req: AuthRequest, res: Response): void => {
  const userId = isStaff(req) ? undefined : req.user?.id;
  res.json(service.getAll(userId));
};

/** GET /appointments/:id — get one (paciente can only see their own) */
export const getAppointmentById = (req: AuthRequest, res: Response): void => {
  const appointment = service.getById(req.params.id as string);
  if (!appointment) {
    res.status(404).json({ message: "Cita no encontrada" });
    return;
  }
  // Patients can only view their own appointments
  if (!isStaff(req) && appointment.createdBy !== req.user?.id) {
    res.status(403).json({ message: "No tienes permiso para ver esta cita" });
    return;
  }
  res.json(appointment);
};

/** POST /appointments — create; links appointment to the requesting user */
export const createAppointment = (req: AuthRequest, res: Response): void => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ errors: errors.array() });
    return;
  }

  const appointment = service.create(req.body, req.user?.id);
  res.status(201).json(appointment);
};

/** PUT /appointments/:id — full update (staff only, or own appointment) */
export const updateAppointment = (req: AuthRequest, res: Response): void => {
  const existing = service.getById(req.params.id as string);
  if (!existing) {
    res.status(404).json({ message: "Cita no encontrada" });
    return;
  }
  // Patients cannot edit appointments
  if (!isStaff(req)) {
    res.status(403).json({ message: "No tienes permiso para editar citas" });
    return;
  }
  const updated = service.update(req.params.id as string, req.body);
  res.json(updated);
};

/** DELETE /appointments/:id — staff can delete any; paciente can delete only their own */
export const deleteAppointment = (req: AuthRequest, res: Response): void => {
  const existing = service.getById(req.params.id as string);
  if (!existing) {
    res.status(404).json({ message: "Cita no encontrada" });
    return;
  }
  // Patients can only delete their own appointments
  if (!isStaff(req) && existing.createdBy !== req.user?.id) {
    res.status(403).json({ message: "No tienes permiso para eliminar esta cita" });
    return;
  }
  service.remove(req.params.id as string);
  res.json({ message: "Cita eliminada correctamente" });
};

/** PATCH /appointments/:id/status — staff only */
export const changeStatus = (req: AuthRequest, res: Response): void => {
  if (!isStaff(req)) {
    res.status(403).json({ message: "Solo el personal puede cambiar el estado" });
    return;
  }

  const { status, cancellationReason } = req.body as {
    status: unknown;
    cancellationReason?: string;
  };

  if (!status || !VALID_STATUSES.includes(status as AppointmentStatus)) {
    res.status(400).json({
      message: `Estado inválido. Debe ser uno de: ${VALID_STATUSES.join(", ")}`,
    });
    return;
  }

  // If cancelling with a reason, use full update to persist both fields atomically
  if (status === "cancelada" && cancellationReason?.trim()) {
    const updated = service.update(req.params.id as string, {
      status: "cancelada",
      cancellationReason: cancellationReason.trim(),
    });
    if (!updated) { res.status(404).json({ message: "Cita no encontrada" }); return; }
    res.json(updated);
    return;
  }

  const updated = service.updateStatus(
    req.params.id as string,
    status as AppointmentStatus
  );
  if (!updated) {
    res.status(404).json({ message: "Cita no encontrada" });
    return;
  }
  res.json(updated);
};
