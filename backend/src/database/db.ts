import fs from "fs";
import path from "path";
import bcrypt from "bcryptjs";
import { Appointment } from "../models/appointment.model";
import { User } from "../models/user.model";
import { Specialty } from "../models/specialty.model";
import { Doctor } from "../models/doctor.model";

// ── Data directory & file paths ───────────────────────────────────────────────

const DATA_DIR = path.join(__dirname, "../../../data");
const DB_FILE          = path.join(DATA_DIR, "appointments.json");
const USERS_FILE       = path.join(DATA_DIR, "users.json");
const SPECIALTIES_FILE = path.join(DATA_DIR, "specialties.json");
const DOCTORS_FILE     = path.join(DATA_DIR, "doctors.json");

if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

if (!fs.existsSync(DB_FILE))
  fs.writeFileSync(DB_FILE, JSON.stringify([], null, 2), "utf-8");

if (!fs.existsSync(USERS_FILE)) {
  const defaultAdmin: User = {
    id: "1",
    username: "admin",
    password: bcrypt.hashSync("admin2026", 10),
    name: "Administrador",
    role: "admin",
    createdAt: new Date().toISOString(),
  };
  fs.writeFileSync(USERS_FILE, JSON.stringify([defaultAdmin], null, 2), "utf-8");
}

const DEFAULT_SPECIALTIES: Specialty[] = [
  { id: "sp1", name: "Cardiología",     color: "#EF4444", icon: "❤️",  createdAt: new Date().toISOString() },
  { id: "sp2", name: "Pediatría",       color: "#3B82F6", icon: "👶",  createdAt: new Date().toISOString() },
  { id: "sp3", name: "Neurología",      color: "#8B5CF6", icon: "🧠",  createdAt: new Date().toISOString() },
  { id: "sp4", name: "Traumatología",   color: "#F59E0B", icon: "🦴",  createdAt: new Date().toISOString() },
  { id: "sp5", name: "Dermatología",    color: "#EC4899", icon: "🩺",  createdAt: new Date().toISOString() },
  { id: "sp6", name: "Medicina General",color: "#10B981", icon: "🏥",  createdAt: new Date().toISOString() },
];

if (!fs.existsSync(SPECIALTIES_FILE))
  fs.writeFileSync(SPECIALTIES_FILE, JSON.stringify(DEFAULT_SPECIALTIES, null, 2), "utf-8");

if (!fs.existsSync(DOCTORS_FILE))
  fs.writeFileSync(DOCTORS_FILE, JSON.stringify([], null, 2), "utf-8");

// ── Appointments ──────────────────────────────────────────────────────────────

export const readStore = (): Appointment[] => {
  try { return JSON.parse(fs.readFileSync(DB_FILE, "utf-8")) as Appointment[]; }
  catch { return []; }
};

export const writeStore = (appointments: Appointment[]): void => {
  fs.writeFileSync(DB_FILE, JSON.stringify(appointments, null, 2), "utf-8");
};

// ── Users ─────────────────────────────────────────────────────────────────────

export const readUsers = (): User[] => {
  try { return JSON.parse(fs.readFileSync(USERS_FILE, "utf-8")) as User[]; }
  catch { return []; }
};

export const writeUsers = (users: User[]): void => {
  fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2), "utf-8");
};

// ── Specialties ───────────────────────────────────────────────────────────────

export const readSpecialties = (): Specialty[] => {
  try { return JSON.parse(fs.readFileSync(SPECIALTIES_FILE, "utf-8")) as Specialty[]; }
  catch { return []; }
};

export const writeSpecialties = (s: Specialty[]): void => {
  fs.writeFileSync(SPECIALTIES_FILE, JSON.stringify(s, null, 2), "utf-8");
};

// ── Doctors ───────────────────────────────────────────────────────────────────

export const readDoctors = (): Doctor[] => {
  try { return JSON.parse(fs.readFileSync(DOCTORS_FILE, "utf-8")) as Doctor[]; }
  catch { return []; }
};

export const writeDoctors = (d: Doctor[]): void => {
  fs.writeFileSync(DOCTORS_FILE, JSON.stringify(d, null, 2), "utf-8");
};
