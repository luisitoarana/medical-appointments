import { v4 as uuidv4 } from "uuid";
import { readSpecialties, writeSpecialties } from "../database/db";
import { Specialty, CreateSpecialtyDto } from "../models/specialty.model";

export const getAll = (): Specialty[] => readSpecialties();

export const getById = (id: string): Specialty | undefined =>
  readSpecialties().find((s) => s.id === id);

export const create = (data: CreateSpecialtyDto): Specialty => {
  const specialties = readSpecialties();
  const newItem: Specialty = {
    id: uuidv4(),
    name: data.name.trim(),
    color: data.color,
    icon: data.icon,
    createdAt: new Date().toISOString(),
  };
  specialties.push(newItem);
  writeSpecialties(specialties);
  return newItem;
};

export const update = (id: string, data: Partial<CreateSpecialtyDto>): Specialty | null => {
  const specialties = readSpecialties();
  const idx = specialties.findIndex((s) => s.id === id);
  if (idx === -1) return null;
  specialties[idx] = { ...specialties[idx], ...data } as Specialty;
  writeSpecialties(specialties);
  return specialties[idx];
};

export const remove = (id: string): void => {
  writeSpecialties(readSpecialties().filter((s) => s.id !== id));
};
