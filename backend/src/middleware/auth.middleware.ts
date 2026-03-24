import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET ?? "medicitas_secret_2024";

export interface TokenPayload {
  id: string;
  username: string;
  name: string;
  role: string;
}

/** Extends Express Request with the decoded JWT payload */
export interface AuthRequest extends Request {
  user?: TokenPayload;
}

/**
 * Middleware that validates the Bearer token from the Authorization header.
 * Returns 401 if missing or invalid.
 */
export const authenticate = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): void => {
  const authHeader = req.headers["authorization"];

  if (!authHeader?.startsWith("Bearer ")) {
    res.status(401).json({ message: "Token de acceso requerido" });
    return;
  }

  const token = authHeader.slice(7);

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as TokenPayload;
    req.user = decoded;
    next();
  } catch {
    res.status(401).json({ message: "Token inválido o expirado" });
  }
};
