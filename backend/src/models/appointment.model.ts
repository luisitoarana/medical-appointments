/** Valid statuses for a medical appointment */
export type AppointmentStatus = "pendiente" | "confirmada" | "cancelada";

/** Full appointment entity */
export interface Appointment {
  id: string;
  patientName: string;
  doctorName: string;
  appointmentDate: string;
  reason: string;
  status: AppointmentStatus;
  createdAt: string;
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
};
