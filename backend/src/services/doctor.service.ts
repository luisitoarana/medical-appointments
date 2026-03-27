import { v4 as uuidv4 } from "uuid";
import { readDoctors, writeDoctors, readUsers, readSpecialties } from "../database/db";
import { Doctor, CreateDoctorDto } from "../models/doctor.model";

export const getAll = (): Doctor[] => readDoctors();

export const getById = (id: string): Doctor | undefined =>
  readDoctors().find((d) => d.id === id);

export const create = (data: CreateDoctorDto): Doctor => {
  const doctors = readDoctors();
  const user = readUsers().find((u) => u.id === data.userId);
  const specialty = readSpecialties().find((s) => s.id === data.specialtyId);

  const newDoctor: Doctor = {
    id: uuidv4(),
    userId: data.userId,
    name: user?.name ?? "Doctor",
    specialtyId: data.specialtyId,
    specialtyName: specialty?.name ?? "",
    slotDurationMinutes: data.slotDurationMinutes,
    workSchedule: data.workSchedule,
    createdAt: new Date().toISOString(),
  };

  doctors.push(newDoctor);
  writeDoctors(doctors);
  return newDoctor;
};

export const update = (id: string, data: Partial<CreateDoctorDto>): Doctor | null => {
  const doctors = readDoctors();
  const idx = doctors.findIndex((d) => d.id === id);
  if (idx === -1) return null;

  if (data.specialtyId) {
    const specialty = readSpecialties().find((s) => s.id === data.specialtyId);
    (data as Partial<Doctor>).specialtyName = specialty?.name ?? "";
  }

  doctors[idx] = { ...doctors[idx], ...data } as Doctor;
  writeDoctors(doctors);
  return doctors[idx];
};

export const remove = (id: string): void => {
  writeDoctors(readDoctors().filter((d) => d.id !== id));
};

// ── Available slots ───────────────────────────────────────────────────────────

function parseTime(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

function minutesToHHMM(minutes: number): string {
  const h = Math.floor(minutes / 60).toString().padStart(2, "0");
  const m = (minutes % 60).toString().padStart(2, "0");
  return `${h}:${m}`;
}

export const getAvailableSlots = (
  doctorId: string,
  date: string,         // "YYYY-MM-DD"
  bookedTimes: Set<string> // "HH:mm" of already-booked slots
): string[] => {
  const doctor = getById(doctorId);
  if (!doctor) return [];

  const dayOfWeek = new Date(date + "T12:00:00").getDay() as 0|1|2|3|4|5|6;
  const schedule = doctor.workSchedule.find((e) => e.dayOfWeek === dayOfWeek);
  if (!schedule) return [];

  const slots: string[] = [];
  let current = parseTime(schedule.start);
  const end = parseTime(schedule.end);

  while (current + doctor.slotDurationMinutes <= end) {
    const slot = minutesToHHMM(current);
    if (!bookedTimes.has(slot)) slots.push(slot);
    current += doctor.slotDurationMinutes;
  }

  return slots;
};
