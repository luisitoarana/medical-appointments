/** Valid statuses for a medical appointment */
export type AppointmentStatus = "pendiente" | "confirmada" | "cancelada" | "completada";

/** Full appointment entity */
export interface Appointment {
  id: string;
  patientName: string;
  doctorName: string;
  appointmentDate: string;
  reason: string;
  status: AppointmentStatus;
  createdAt: string;
  /** ID of the user who created this appointment (set automatically) */
  createdBy?: string;
  /** Linked doctor profile ID */
  doctorId?: string;
  /** Linked specialty ID */
  specialtyId?: string;
  /** Duration in minutes (from doctor's slot setting) */
  durationMinutes?: number;
  /** Staff-only internal observations */
  internalNotes?: string;
  /** Required when status = "cancelada" */
  cancellationReason?: string;
}

/** Payload for creating a new appointment */
export interface CreateAppointmentDto {
  patientName: string;
  doctorName: string;
  appointmentDate: string;
  reason: string;
}

/** Payload for updating an existing appointment */
export type UpdateAppointmentDto = Partial<CreateAppointmentDto> & {
  status?: AppointmentStatus;
  doctorId?: string;
  specialtyId?: string;
  durationMinutes?: number;
  internalNotes?: string;
  cancellationReason?: string;
};
