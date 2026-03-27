import { Response } from "express";
import * as service from "../services/doctor.service";
import { readStore } from "../database/db";
import type { AuthRequest } from "../middleware/auth.middleware";

const STAFF = ["admin", "medico", "enfermera", "recepcionista"];

const staffOnly = (req: AuthRequest, res: Response): boolean => {
  if (!STAFF.includes(req.user?.role ?? "")) {
    res.status(403).json({ message: "Acceso denegado" });
    return true;
  }
  return false;
};

const adminOnly = (req: AuthRequest, res: Response): boolean => {
  if (req.user?.role !== "admin") {
    res.status(403).json({ message: "Solo el administrador puede realizar esta acción" });
    return true;
  }
  return false;
};

export const getDoctors = (_req: AuthRequest, res: Response): void => {
  res.json(service.getAll());
};

export const getDoctorById = (req: AuthRequest, res: Response): void => {
  const d = service.getById(req.params.id);
  if (!d) { res.status(404).json({ message: "Doctor no encontrado" }); return; }
  res.json(d);
};

export const createDoctor = (req: AuthRequest, res: Response): void => {
  if (adminOnly(req, res)) return;
  const { userId, specialtyId, slotDurationMinutes, workSchedule } = req.body;
  if (!userId || !specialtyId || !slotDurationMinutes || !workSchedule) {
    res.status(400).json({ message: "Todos los campos son requeridos" });
    return;
  }
  res.status(201).json(service.create(req.body));
};

export const updateDoctor = (req: AuthRequest, res: Response): void => {
  if (adminOnly(req, res)) return;
  const updated = service.update(req.params.id, req.body);
  if (!updated) { res.status(404).json({ message: "Doctor no encontrado" }); return; }
  res.json(updated);
};

export const deleteDoctor = (req: AuthRequest, res: Response): void => {
  if (adminOnly(req, res)) return;
  if (!service.getById(req.params.id)) {
    res.status(404).json({ message: "Doctor no encontrado" }); return;
  }
  service.remove(req.params.id);
  res.json({ message: "Doctor eliminado" });
};

export const getSlots = (req: AuthRequest, res: Response): void => {
  const { id } = req.params;
  const { date } = req.query as { date?: string };

  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    res.status(400).json({ message: "Parámetro date requerido (YYYY-MM-DD)" });
    return;
  }

  if (!service.getById(id)) {
    res.status(404).json({ message: "Doctor no encontrado" }); return;
  }

  // Collect already-booked slots for this doctor on this date
  const booked = readStore().filter(
    (a) =>
      a.doctorId === id &&
      a.appointmentDate.startsWith(date) &&
      a.status !== "cancelada"
  );
  const bookedTimes = new Set(
    booked.map((a) => a.appointmentDate.slice(11, 16))
  );

  const slots = service.getAvailableSlots(id, date, bookedTimes);
  res.json({ date, doctorId: id, slots });
};
