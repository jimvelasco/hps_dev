import express from "express";
import authenticateToken from "../middleware/authenticateToken.js";
import {
  getViolationsByHoaId,
  getViolationById,
  createViolation,
  updateViolation,
  deleteViolation,
  deleteViolations
} from "../controllers/violationController.js";

const router = express.Router();

router.get("/:hoaId", getViolationsByHoaId);
router.get("/id/:violationId", getViolationById);
router.post("/", createViolation);
router.put("/:violationId", updateViolation);
router.delete("/:hoaId/bulk", authenticateToken, deleteViolations);
router.delete("/:violationId", deleteViolation);

export default router;
