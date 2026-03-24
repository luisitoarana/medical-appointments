import { Router } from "express";
import { body } from "express-validator";
import * as controller from "../controllers/appointment.controller";

const router = Router();

// GET /appointments
router.get("/", controller.getAppointments);

// GET /appointments/:id
router.get("/:id", controller.getAppointmentById);

// POST /appointments
router.post(
  "/",
  [
    body("patientName")
      .notEmpty()
      .withMessage("El nombre del paciente es obligatorio")
      .isLength({ max: 100 })
      .withMessage("Máximo 100 caracteres"),
    body("doctorName")
      .notEmpty()
      .withMessage("El nombre del doctor es obligatorio")
      .isLength({ max: 100 })
      .withMessage("Máximo 100 caracteres"),
    body("appointmentDate")
      .notEmpty()
      .withMessage("La fecha de la cita es obligatoria")
      .isISO8601()
      .withMessage("Formato de fecha inválido"),
    body("reason")
      .notEmpty()
      .withMessage("El motivo de la cita es obligatorio")
      .isLength({ max: 500 })
      .withMessage("Máximo 500 caracteres"),
  ],
  controller.createAppointment
);

// PUT /appointments/:id
router.put("/:id", controller.updateAppointment);

// DELETE /appointments/:id
router.delete("/:id", controller.deleteAppointment);

// PATCH /appointments/:id/status
router.patch("/:id/status", controller.changeStatus);

export default router;
