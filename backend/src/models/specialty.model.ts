export interface Specialty {
  id: string;
  name: string;
  color: string;   // hex e.g. "#EF4444"
  icon: string;    // emoji e.g. "❤️"
  createdAt: string;
}

export interface CreateSpecialtyDto {
  name: string;
  color: string;
  icon: string;
}
