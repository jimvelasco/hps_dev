import express from "express";
import { getVehiclesByHoaId ,getVehiclesByHoaIdOwner,getVehiclesByHoaIdOwnerId, getVehiclesByHoaIdUserId,
    getVehicleById, createVehicle, updateVehicle, deleteVehicle, 
    deleteVehiclesByStatusFlag, batchUpdateDateFields, 
    updateVehiclePayment, jjvrunquery,getVehiclesForUnitNumber, getHPSRecordsByHoaId, deleteRenterVehicles,
    deleteHPSRecords, lookupPlate,getOnsiteVehiclesByHoaId,getAdminVehiclesByHoaId,getVehiclesByHoaIdUnitNumber,
getAdminAllVehiclesByHoaId,getAdminViolationsByHoaId} from "../controllers/vehicleController.js";
import validateRequest from "../middleware/validateRequest.js";
import { createVehicleSchema, updateVehicleSchema } from "../schemas/vehicleSchemas.js";

const router = express.Router();

router.post("/lookup-plate", lookupPlate);
router.post("/", validateRequest(createVehicleSchema), createVehicle);
router.post("/jjvrunquery/:hoaId", jjvrunquery);
router.put("/batch/update-dates", batchUpdateDateFields);
router.put("/:vehicleId", validateRequest(updateVehicleSchema), updateVehicle);
router.put("/payment/:vehicleId", updateVehiclePayment);
router.delete("/status/:statusFlag", deleteVehiclesByStatusFlag);
router.delete("/renter-vehicles/:hoaId", deleteRenterVehicles);
router.delete("/hpsrecords/:hoaId", deleteHPSRecords);
router.delete("/:vehicleId", deleteVehicle);
router.get("/id/:vehicleId", getVehicleById);
router.get("/hpsrecords/:hoaId", getHPSRecordsByHoaId);
router.get("/:hoaId/allvehicles/:unitnumber", getVehiclesByHoaIdUnitNumber);

router.get("/:hoaId/rentervehicles/:unitNumber", getVehiclesForUnitNumber);

//router.get("/:hoaId/:role(owner|renter|admin)/:ownerid", getVehiclesByHoaIdOwnerId);

//router.get("/:hoaId/:role",getVehiclesByHoaIdOwner);
router.get("/allhoaid/:hoaId", getVehiclesByHoaId); // this gets even the expired rental vehicles
//router.get("/allhoaid/:hoaId", getOnsiteVehiclesByHoaId);

router.get("/onsiteonly/:hoaId", getOnsiteVehiclesByHoaId);


router.get("/adminvehicles/:hoaId", getAdminVehiclesByHoaId);
router.get("/adminallvehicles/:hoaId", getAdminAllVehiclesByHoaId);

router.get("/adminviolations/:hoaId", getAdminViolationsByHoaId);




export default router;
