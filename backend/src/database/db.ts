import fs from "fs";
import path from "path";
import { Appointment } from "../models/appointment.model";

// ── Data directory & file path ────────────────────────────────────────────────

const DATA_DIR = path.join(__dirname, "../../../data");
const DB_FILE = path.join(DATA_DIR, "appointments.json");

// Ensure the data directory exists on first run
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Seed an empty store if the file does not yet exist
if (!fs.existsSync(DB_FILE)) {
  fs.writeFileSync(DB_FILE, JSON.stringify([], null, 2), "utf-8");
}

// ── Read / write helpers ──────────────────────────────────────────────────────

/** Load all appointments from the JSON file */
export const readStore = (): Appointment[] => {
  try {
    const raw = fs.readFileSync(DB_FILE, "utf-8");
    return JSON.parse(raw) as Appointment[];
  } catch {
    return [];
  }
};

/** Persist the appointments array to the JSON file */
export const writeStore = (appointments: Appointment[]): void => {
  fs.writeFileSync(DB_FILE, JSON.stringify(appointments, null, 2), "utf-8");
};
