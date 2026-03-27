import { Router } from "express";
import * as ctrl from "../controllers/specialty.controller";

const router = Router();

router.get("/",      ctrl.getSpecialties);
router.get("/:id",   ctrl.getSpecialtyById);
router.post("/",     ctrl.createSpecialty);
router.put("/:id",   ctrl.updateSpecialty);
router.delete("/:id",ctrl.deleteSpecialty);

export default router;
