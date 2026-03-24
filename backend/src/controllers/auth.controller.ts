import { Request, Response } from "express";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET ?? "medicitas_secret_2024";
const TOKEN_EXPIRY = "24h";

/** Hardcoded user store — suitable for a demo / evaluation project */
const USERS = [
  {
    id: "1",
    username: "admin",
    password: "admin",
    name: "Administrador",
    role: "admin",
  },
] as const;

type LoginBody = { username?: string; password?: string };

/** POST /auth/login */
export const login = (req: Request, res: Response): void => {
  const { username, password } = req.body as LoginBody;

  if (!username || !password) {
    res.status(400).json({ message: "Usuario y contraseña son requeridos" });
    return;
  }

  const user = USERS.find(
    (u) => u.username === username && u.password === password
  );

  if (!user) {
    res.status(401).json({ message: "Credenciales incorrectas" });
    return;
  }

  const payload = {
    id: user.id,
    username: user.username,
    name: user.name,
    role: user.role,
  };

  const token = jwt.sign(payload, JWT_SECRET, { expiresIn: TOKEN_EXPIRY });

  res.json({
    token,
    user: { id: user.id, username: user.username, name: user.name, role: user.role },
  });
};

/** GET /auth/me — returns the authenticated user info */
export const me = (req: Request, res: Response): void => {
  // req.user is attached by the authenticate middleware
  const user = (req as Request & { user?: typeof payload })["user"];
  res.json(user ?? null);
};

// Helper type alias
type payload = { id: string; username: string; name: string; role: string };
