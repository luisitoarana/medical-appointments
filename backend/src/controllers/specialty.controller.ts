import { Response } from "express";
import * as service from "../services/specialty.service";
import type { AuthRequest } from "../middleware/auth.middleware";

const adminOnly = (req: AuthRequest, res: Response): boolean => {
  if (req.user?.role !== "admin") {
    res.status(403).json({ message: "Solo el administrador puede realizar esta acción" });
    return true;
  }
  return false;
};

export const getSpecialties = (_req: AuthRequest, res: Response): void => {
  res.json(service.getAll());
};

export const getSpecialtyById = (req: AuthRequest, res: Response): void => {
  const s = service.getById(req.params.id);
  if (!s) { res.status(404).json({ message: "Especialidad no encontrada" }); return; }
  res.json(s);
};

export const createSpecialty = (req: AuthRequest, res: Response): void => {
  if (adminOnly(req, res)) return;
  const { name, color, icon } = req.body as { name?: string; color?: string; icon?: string };
  if (!name?.trim() || !color || !icon) {
    res.status(400).json({ message: "Nombre, color e ícono son requeridos" });
    return;
  }
  res.status(201).json(service.create({ name, color, icon }));
};

export const updateSpecialty = (req: AuthRequest, res: Response): void => {
  if (adminOnly(req, res)) return;
  const updated = service.update(req.params.id, req.body);
  if (!updated) { res.status(404).json({ message: "Especialidad no encontrada" }); return; }
  res.json(updated);
};

export const deleteSpecialty = (req: AuthRequest, res: Response): void => {
  if (adminOnly(req, res)) return;
  if (!service.getById(req.params.id)) {
    res.status(404).json({ message: "Especialidad no encontrada" }); return;
  }
  service.remove(req.params.id);
  res.json({ message: "Especialidad eliminada" });
};
