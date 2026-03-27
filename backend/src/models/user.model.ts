export type UserRole = "admin" | "medico" | "enfermera" | "recepcionista" | "paciente";

export interface User {
  id: string;
  username: string;
  password: string; // plain-text for demo; use bcrypt in production
  name: string;
  role: UserRole;
  createdAt: string;
}

export interface CreateUserDto {
  username: string;
  password: string;
  name: string;
  role?: UserRole;
}
