export interface WorkScheduleEntry {
  /** 0 = Sunday … 6 = Saturday */
  dayOfWeek: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  start: string;  // "08:00"
  end: string;    // "17:00"
}

export interface Doctor {
  id: string;
  userId: string;            // must be a user with role "medico"
  name: string;              // denormalized for convenience
  specialtyId: string;
  specialtyName: string;     // denormalized for convenience
  slotDurationMinutes: 30 | 60;
  workSchedule: WorkScheduleEntry[];
  createdAt: string;
}

export interface CreateDoctorDto {
  userId: string;
  specialtyId: string;
  slotDurationMinutes: 30 | 60;
  workSchedule: WorkScheduleEntry[];
}
