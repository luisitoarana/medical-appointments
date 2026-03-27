import { Request, Response } from "express";
import { v4 as uuidv4 } from "uuid";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { readUsers, writeUsers } from "../database/db";
import type { AuthRequest } from "../middleware/auth.middleware";
import type { UserRole } from "../models/user.model";

const JWT_SECRET = process.env.JWT_SECRET ?? "medicitas_secret_2024";
const TOKEN_EXPIRY = "24h";

function makeToken(user: { id: string; username: string; name: string; role: string }) {
  return jwt.sign(
    { id: user.id, username: user.username, name: user.name, role: user.role },
    JWT_SECRET,
    { expiresIn: TOKEN_EXPIRY }
  );
}

/** POST /auth/login */
export const login = (req: Request, res: Response): void => {
  const { username, password } = req.body as { username?: string; password?: string };

  if (!username || !password) {
    res.status(400).json({ message: "Usuario y contraseña son requeridos" });
    return;
  }

  const users = readUsers();
  const user = users.find(
    (u) => u.username === username && bcrypt.compareSync(password, u.password)
  );

  if (!user) {
    res.status(401).json({ message: "Credenciales incorrectas" });
    return;
  }

  const token = makeToken(user);
  res.json({
    token,
    user: { id: user.id, username: user.username, name: user.name, role: user.role },
  });
};

/** POST /auth/register — public, always creates a "paciente" account */
export const register = (req: Request, res: Response): void => {
  const { username, password, name } = req.body as {
    username?: string;
    password?: string;
    name?: string;
  };

  if (!username?.trim() || !password || !name?.trim()) {
    res.status(400).json({ message: "Usuario, contraseña y nombre son requeridos" });
    return;
  }

  if (password.length < 4) {
    res.status(400).json({ message: "La contraseña debe tener al menos 4 caracteres" });
    return;
  }

  const RESERVED = ["admin", "administrador"];
  if (RESERVED.includes(username.trim().toLowerCase())) {
    res.status(400).json({ message: "Ese nombre de usuario no está disponible" });
    return;
  }

  const users = readUsers();
  const exists = users.some((u) => u.username === username.trim().toLowerCase());
  if (exists) {
    res.status(409).json({ message: "El nombre de usuario ya está en uso" });
    return;
  }

  const newUser = {
    id: uuidv4(),
    username: username.trim().toLowerCase(),
    password: bcrypt.hashSync(password, 10),
    name: name.trim(),
    role: "paciente" as UserRole,   // always paciente from the public endpoint
    createdAt: new Date().toISOString(),
  };

  users.push(newUser);
  writeUsers(users);

  const token = makeToken(newUser);
  res.status(201).json({
    token,
    user: { id: newUser.id, username: newUser.username, name: newUser.name, role: newUser.role },
  });
};

/** POST /auth/staff — admin only, creates staff users with any role */
export const createStaff = (req: AuthRequest, res: Response): void => {
  if (req.user?.role !== "admin") {
    res.status(403).json({ message: "Solo el administrador puede crear personal" });
    return;
  }

  const { username, password, name, role } = req.body as {
    username?: string;
    password?: string;
    name?: string;
    role?: UserRole;
  };

  if (!username?.trim() || !password || !name?.trim()) {
    res.status(400).json({ message: "Usuario, contraseña y nombre son requeridos" });
    return;
  }

  if (password.length < 4) {
    res.status(400).json({ message: "La contraseña debe tener al menos 4 caracteres" });
    return;
  }

  const staffRoles: UserRole[] = ["admin", "medico", "enfermera", "recepcionista"];
  if (!role || !staffRoles.includes(role)) {
    res.status(400).json({ message: "Rol inválido. Debe ser: admin, medico, enfermera o recepcionista" });
    return;
  }

  const users = readUsers();
  const exists = users.some((u) => u.username === username.trim().toLowerCase());
  if (exists) {
    res.status(409).json({ message: "El nombre de usuario ya está en uso" });
    return;
  }

  const newUser = {
    id: uuidv4(),
    username: username.trim().toLowerCase(),
    password: bcrypt.hashSync(password, 10),
    name: name.trim(),
    role,
    createdAt: new Date().toISOString(),
  };

  users.push(newUser);
  writeUsers(users);

  res.status(201).json({
    user: { id: newUser.id, username: newUser.username, name: newUser.name, role: newUser.role },
  });
};

/** GET /auth/me — returns the authenticated user info */
export const me = (req: AuthRequest, res: Response): void => {
  res.json(req.user ?? null);
};

/** GET /auth/users — list all users (staff only, passwords omitted) */
export const listUsers = (req: AuthRequest, res: Response): void => {
  const staffRoles = ["admin", "medico", "enfermera", "recepcionista"];
  if (!staffRoles.includes(req.user?.role ?? "")) {
    res.status(403).json({ message: "Acceso denegado" });
    return;
  }
  const users = readUsers().map(({ password: _p, ...u }) => u);
  res.json(users);
};

/** DELETE /auth/users/:id — remove a user (admin only) */
export const deleteUser = (req: AuthRequest, res: Response): void => {
  if (req.user?.role !== "admin") {
    res.status(403).json({ message: "Solo el administrador puede eliminar usuarios" });
    return;
  }
  if (req.params.id === req.user.id) {
    res.status(400).json({ message: "No puedes eliminar tu propio usuario" });
    return;
  }
  const users = readUsers();
  const idx = users.findIndex((u) => u.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ message: "Usuario no encontrado" });
    return;
  }
  users.splice(idx, 1);
  writeUsers(users);
  res.json({ message: "Usuario eliminado correctamente" });
};
