import { Request, Response } from "express";
import { validationResult } from "express-validator";
import * as service from "../services/appointment.service";
import { AppointmentStatus } from "../models/appointment.model";

const VALID_STATUSES: AppointmentStatus[] = [
  "pendiente",
  "confirmada",
  "cancelada",
];

/** GET /appointments — list all */
export const getAppointments = (_req: Request, res: Response): void => {
  res.json(service.getAll());
};

/** GET /appointments/:id — get one */
export const getAppointmentById = (req: Request, res: Response): void => {
  const appointment = service.getById(req.params.id as string);
  if (!appointment) {
    res.status(404).json({ message: "Cita no encontrada" });
    return;
  }
  res.json(appointment);
};

/** POST /appointments — create */
export const createAppointment = (req: Request, res: Response): void => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ errors: errors.array() });
    return;
  }

  const appointment = service.create(req.body);
  res.status(201).json(appointment);
};

/** PUT /appointments/:id — full update */
export const updateAppointment = (req: Request, res: Response): void => {
  const updated = service.update(req.params.id as string, req.body);
  if (!updated) {
    res.status(404).json({ message: "Cita no encontrada" });
    return;
  }
  res.json(updated);
};

/** DELETE /appointments/:id — remove */
export const deleteAppointment = (req: Request, res: Response): void => {
  const existing = service.getById(req.params.id as string);
  if (!existing) {
    res.status(404).json({ message: "Cita no encontrada" });
    return;
  }
  service.remove(req.params.id as string);
  res.json({ message: "Cita eliminada correctamente" });
};

/** PATCH /appointments/:id/status — change status only */
export const changeStatus = (req: Request, res: Response): void => {
  const { status } = req.body as { status: unknown };

  if (!status || !VALID_STATUSES.includes(status as AppointmentStatus)) {
    res.status(400).json({
      message: `Estado inválido. Debe ser uno de: ${VALID_STATUSES.join(", ")}`,
    });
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
