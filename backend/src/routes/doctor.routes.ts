import { Router } from "express";
import * as ctrl from "../controllers/doctor.controller";

const router = Router();

router.get("/",           ctrl.getDoctors);
router.get("/:id",        ctrl.getDoctorById);
router.get("/:id/slots",  ctrl.getSlots);
router.post("/",          ctrl.createDoctor);
router.put("/:id",        ctrl.updateDoctor);
router.delete("/:id",     ctrl.deleteDoctor);

export default router;
