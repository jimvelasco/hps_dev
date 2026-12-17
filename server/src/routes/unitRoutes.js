import express from "express";
import { getUnits, createUnit, deleteUnit, updateUnit, getUnit, updateAllUnits, getUnitPincodes, updateUnitPincodes } from "../controllers/unitController.js";
import authenticateToken from "../middleware/authenticateToken.js";
import validateRequest from "../middleware/validateRequest.js";
import { updateUnitPincodesSchema } from "../schemas/userSchemas.js";

const router = express.Router();

router.get("/", getUnits);
router.get("/:hoaid/admin/pincodes", authenticateToken, getUnitPincodes);
router.patch("/:hoaid/admin/pincodes", authenticateToken, validateRequest(updateUnitPincodesSchema), updateUnitPincodes);
router.get("/:hoaid/:unitnumber", getUnit);

router.put("/batch/update-parking", authenticateToken, updateAllUnits);


router.post("/", authenticateToken, createUnit);
//router.put("/updateunit", validateRequest(updateUnitDetailsSchema), updateUnit);
router.put("/updateunit", authenticateToken, updateUnit);
router.delete("/:hoaid/:unitnumber", authenticateToken, deleteUnit);



export default router;