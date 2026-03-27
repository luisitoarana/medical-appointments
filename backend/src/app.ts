import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import appointmentRoutes from "./routes/appointment.routes";
import authRoutes from "./routes/auth.routes";
import specialtyRoutes from "./routes/specialty.routes";
import doctorRoutes from "./routes/doctor.routes";
import { authenticate } from "./middleware/auth.middleware";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

// ── Public routes ─────────────────────────────────────────────────────────────
app.use("/auth", authRoutes);

app.get("/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// ── Protected routes ──────────────────────────────────────────────────────────
app.use("/appointments", authenticate, appointmentRoutes);
app.use("/specialties",  authenticate, specialtyRoutes);
app.use("/doctors",      authenticate, doctorRoutes);

// ── Start server ──────────────────────────────────────────────────────────────
const PORT = process.env.PORT ?? 3000;

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

export default app;
