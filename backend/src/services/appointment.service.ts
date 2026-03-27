import { v4 as uuidv4 } from "uuid";
import { readStore, writeStore } from "../database/db";
import {
  Appointment,
  AppointmentStatus,
  CreateAppointmentDto,
  UpdateAppointmentDto,
} from "../models/appointment.model";

/** Return all appointments ordered by creation date (newest first).
 *  If userId is provided, only return that user's appointments. */
export const getAll = (userId?: string): Appointment[] => {
  const all = readStore().sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  if (userId) return all.filter((a) => a.createdBy === userId);
  return all;
};

/** Find a single appointment by ID */
export const getById = (id: string): Appointment | undefined =>
  readStore().find((a) => a.id === id);

/** Create and persist a new appointment */
export const create = (data: CreateAppointmentDto, createdBy?: string): Appointment => {
  const appointments = readStore();

  const newAppointment: Appointment = {
    id: uuidv4(),
    patientName: data.patientName,
    doctorName: data.doctorName,
    appointmentDate: data.appointmentDate,
    reason: data.reason,
    status: "pendiente",
    createdAt: new Date().toISOString(),
    ...(createdBy ? { createdBy } : {}),
  };

  appointments.push(newAppointment);
  writeStore(appointments);
  return newAppointment;
};

/** Update an existing appointment; returns null if not found */
export const update = (
  id: string,
  data: UpdateAppointmentDto
): Appointment | null => {
  const appointments = readStore();
  const index = appointments.findIndex((a) => a.id === id);
  if (index === -1) return null;

  appointments[index] = { ...appointments[index], ...data } as Appointment;
  writeStore(appointments);
  return appointments[index] as Appointment;
};

/** Remove an appointment by ID */
export const remove = (id: string): void => {
  const appointments = readStore().filter((a) => a.id !== id);
  writeStore(appointments);
};

/** Change only the status field of an appointment */
export const updateStatus = (
  id: string,
  status: AppointmentStatus
): Appointment | null => {
  const appointments = readStore();
  const appointment = appointments.find((a) => a.id === id);
  if (!appointment) return null;

  appointment.status = status;
  writeStore(appointments);
  return appointment;
};
