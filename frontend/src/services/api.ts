import axios, { AxiosError } from "axios";
import type {
  Appointment,
  AppointmentStatus,
  CreateAppointmentDto,
  UpdateAppointmentDto,
} from "../types/appointment";

const BASE_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3000";

/** Axios instance shared across all API calls */
const client = axios.create({
  baseURL: BASE_URL,
  headers: { "Content-Type": "application/json" },
});

// Attach JWT token from localStorage to every request
client.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// On 401 responses, clear auth and redirect to login
client.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

/** Extract a readable message from any error */
export const getErrorMessage = (error: unknown): string => {
  if (error instanceof AxiosError) {
    const data = error.response?.data as
      | { message?: string; errors?: { msg: string }[] }
      | undefined;
    if (data?.errors?.length) {
      return data.errors.map((e) => e.msg).join(", ");
    }
    return data?.message ?? error.message;
  }
  return "Error desconocido";
};

// ── User types ────────────────────────────────────────────────────────────────

export type UserRole = "admin" | "medico" | "enfermera" | "recepcionista" | "paciente";

export interface SystemUser {
  id: string;
  username: string;
  name: string;
  role: UserRole;
  createdAt: string;
}

export interface CreateStaffDto {
  username: string;
  password: string;
  name: string;
  role: UserRole;
}

export const userService = {
  /** List all users (staff only) */
  getAll: async (): Promise<SystemUser[]> => {
    const { data } = await client.get<SystemUser[]>("/auth/users");
    return data;
  },

  /** Create a new staff user (admin only, protected endpoint) */
  create: async (dto: CreateStaffDto): Promise<SystemUser> => {
    const { data } = await client.post<{ user: SystemUser }>("/auth/staff", dto);
    return data.user;
  },

  /** Delete a user (admin only) */
  remove: async (id: string): Promise<void> => {
    await client.delete(`/auth/users/${id}`);
  },
};

// ── Specialty types ───────────────────────────────────────────────────────────

export interface Specialty {
  id: string;
  name: string;
  color: string;
  icon: string;
  createdAt: string;
}

export interface CreateSpecialtyDto {
  name: string;
  color: string;
  icon: string;
}

export const specialtyService = {
  getAll: async (): Promise<Specialty[]> => {
    const { data } = await client.get<Specialty[]>("/specialties");
    return data;
  },
  getById: async (id: string): Promise<Specialty> => {
    const { data } = await client.get<Specialty>(`/specialties/${id}`);
    return data;
  },
  create: async (dto: CreateSpecialtyDto): Promise<Specialty> => {
    const { data } = await client.post<Specialty>("/specialties", dto);
    return data;
  },
  update: async (id: string, dto: Partial<CreateSpecialtyDto>): Promise<Specialty> => {
    const { data } = await client.put<Specialty>(`/specialties/${id}`, dto);
    return data;
  },
  remove: async (id: string): Promise<void> => {
    await client.delete(`/specialties/${id}`);
  },
};

// ── Doctor types ──────────────────────────────────────────────────────────────

export interface WorkScheduleEntry {
  dayOfWeek: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  start: string;
  end: string;
}

export interface Doctor {
  id: string;
  userId: string;
  name: string;
  specialtyId: string;
  specialtyName: string;
  slotDurationMinutes: 30 | 60;
  workSchedule: WorkScheduleEntry[];
  createdAt: string;
}

export const doctorService = {
  getAll: async (): Promise<Doctor[]> => {
    const { data } = await client.get<Doctor[]>("/doctors");
    return data;
  },
  getById: async (id: string): Promise<Doctor> => {
    const { data } = await client.get<Doctor>(`/doctors/${id}`);
    return data;
  },
  getSlots: async (doctorId: string, date: string): Promise<string[]> => {
    const { data } = await client.get<{ slots: string[] }>(
      `/doctors/${doctorId}/slots`,
      { params: { date } }
    );
    return data.slots;
  },
};

export const appointmentService = {
  /** Retrieve all appointments */
  getAll: async (): Promise<Appointment[]> => {
    const { data } = await client.get<Appointment[]>("/appointments");
    return data;
  },

  /** Retrieve a single appointment by ID */
  getById: async (id: string): Promise<Appointment> => {
    const { data } = await client.get<Appointment>(`/appointments/${id}`);
    return data;
  },

  /** Create a new appointment */
  create: async (dto: CreateAppointmentDto): Promise<Appointment> => {
    const { data } = await client.post<Appointment>("/appointments", dto);
    return data;
  },

  /** Update all fields of an existing appointment */
  update: async (
    id: string,
    dto: UpdateAppointmentDto
  ): Promise<Appointment> => {
    const { data } = await client.put<Appointment>(
      `/appointments/${id}`,
      dto
    );
    return data;
  },

  /** Change only the status of an appointment (optionally with a reason for cancellation) */
  updateStatus: async (
    id: string,
    status: AppointmentStatus,
    cancellationReason?: string
  ): Promise<Appointment> => {
    const { data } = await client.patch<Appointment>(
      `/appointments/${id}/status`,
      { status, ...(cancellationReason ? { cancellationReason } : {}) }
    );
    return data;
  },

  /** Delete an appointment */
  remove: async (id: string): Promise<void> => {
    await client.delete(`/appointments/${id}`);
  },
};
