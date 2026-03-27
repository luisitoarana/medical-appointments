import { Router } from "express";
import { login, register, createStaff, me, listUsers, deleteUser } from "../controllers/auth.controller";
import { authenticate } from "../middleware/auth.middleware";

const router = Router();

/** POST /auth/login */
router.post("/login", login);

/** POST /auth/register — public, creates paciente */
router.post("/register", register);

/** POST /auth/staff — admin only, creates staff users */
router.post("/staff", authenticate, createStaff);

/** GET /auth/me — protected */
router.get("/me", authenticate, me);

/** GET /auth/users — list all users (staff only) */
router.get("/users", authenticate, listUsers);

/** DELETE /auth/users/:id — remove user (admin only) */
router.delete("/users/:id", authenticate, deleteUser);

export default router;
