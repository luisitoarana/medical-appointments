export type AppointmentStatus = "pendiente" | "confirmada" | "cancelada" | "completada";

export interface Appointment {
  id: string;
  patientName: string;
  doctorName: string;
  appointmentDate: string;
  reason: string;
  status: AppointmentStatus;
  createdAt: string;
  createdBy?: string;
  doctorId?: string;
  specialtyId?: string;
  durationMinutes?: number;
  internalNotes?: string;
  cancellationReason?: string;
}

export interface CreateAppointmentDto {
  patientName: string;
  doctorName: string;
  appointmentDate: string;
  reason: string;
  doctorId?: string;
  specialtyId?: string;
  durationMinutes?: number;
}

export type UpdateAppointmentDto = Partial<CreateAppointmentDto> & {
  status?: AppointmentStatus;
  internalNotes?: string;
  cancellationReason?: string;
};
