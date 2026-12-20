import Vehicle from "../models/Vehicle.js";
import Violation from "../models/Violation.js";
import HPSRecord from "../models/HPSRecord.js";

  const formatLocalDate = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;


const logHPSRecord = async (vehicle, oldStartDate = null, oldEndDate = null) => {
  try {
    // console.log("Logging HPSRecord for vehicle:", vehicle._id, "owner:", vehicle.ownerid);
    await HPSRecord.create({
      hoaid: vehicle.hoaid,
      vehicleId: vehicle._id,
      ownerId: vehicle.ownerid || null,
      unitnumber: vehicle.unitnumber || "N/A",
      ownertype: vehicle.carownertype || "unknown",
      firstname: vehicle.carowner_fname || "unknown",
      lastname: vehicle.carowner_lname || "unknown",
      phone: vehicle.carownerphone || "",
      cartype: vehicle.vehicle_type || "Car",
      plate: vehicle.plate || "UNKNOWN",
      platestate: vehicle.plate_state || "XX",
      requires_payment: vehicle.requires_payment || 0,
      original_startdate: oldStartDate || vehicle.startdate,
      original_enddate: oldEndDate || vehicle.enddate,
      startdate: vehicle.startdate,
      enddate: vehicle.enddate
    });
  } catch (error) {
    console.error("Failed to log HPSRecord:", error.message);
  }
};

const logHPSRecordUpdate = async (vehicleId, newStartDate, newEndDate) => {
  try {
    // await HPSRecord.findOneAndUpdate(
    //   { vehicleId: vehicleId },
    //   { startdate: newStartDate, enddate: newEndDate },
    //   { sort: { createdAt: -1 } }
    // );
     await HPSRecord.findOneAndUpdate(
      { vehicleId: vehicleId },
      { startdate: newStartDate, enddate: newEndDate }
    );
  } catch (error) {
    console.error("Failed to update HPSRecord:", error);
  }
};

const getVehiclesByHoaId = async (req, res) => {
  try {
    const { hoaId } = req.params;
    const { filter } = req.query;

    const qry = { hoaid: hoaId };
    
    const vehicles = await Vehicle.find(qry);
   // console.log('controller getVehiclesByHoaId',vehicles)
    res.json(vehicles);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


const getOnsiteVehiclesByHoaId = async (req, res) => {
  try {
    const { hoaId } = req.params;
    const { filter } = req.query;
    const today = formatLocalDate(new Date());
    const qry = { hoaid: hoaId, enddate: { $gte: today } };
    const vehicles = await Vehicle.find(qry);
    //  console.log("getOnsiteVehiclesByHoaId reponse size is:", vehicles.length);
    res.json(vehicles);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


const getAdminVehiclesByHoaId = async (req, res) => {
  try {
    const { hoaId } = req.params;
    const today = formatLocalDate(new Date());
    const qry = { hoaid: hoaId, enddate: { $gte: today } };
   

    const qry2 = {
  $and: [
    { hoaid: hoaId },
    {
      $or: [
        { carownertype: { $ne: "renter" } },
        {
          $and: [
            { carownertype: "renter" },
            { enddate: { $gte: today } }
          ]
        }
      ]
    }
  ]
}
//console.log('qry2',qry2,'today',today)
// vehicles.filter(v => v.carownertype !== "xrenter")

    const vehicles = await Vehicle.find(qry2);
  // console.log("getAdminVehiclesByHoaId vehicles is:", vehicles.filter(v => v.carownertype==="renter"))
    res.json(vehicles);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};



// used in usage report
const getAdminAllVehiclesByHoaId = async (req, res) => {
  try {
    const { hoaId } = req.params;
    const { startDate, endDate, dateFilter = "start" } = req.query;

    if (!["start", "end", "both"].includes(dateFilter)) {
      return res.status(400).json({ message: "Date filter must be start, end, or both" });
    }

    const isValidDate = (value) => typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) &&
      !Number.isNaN(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value;

    if ((startDate && !isValidDate(startDate)) || (endDate && !isValidDate(endDate)) ||
        (startDate && endDate && startDate > endDate)) {
      return res.status(400).json({ message: "Enter a valid date range (YYYY-MM-DD)" });
    }

    const query = { hoaid: hoaId };
    if (startDate || endDate) {
      const dateRange = {};
      if (startDate) dateRange.$gte = startDate;
      if (endDate) dateRange.$lte = endDate;

      if (dateFilter !== "end") query.startdate = dateRange;
      if (dateFilter !== "start") query.enddate = dateRange;
    }

    const vehicles = await Vehicle.find(query);
    res.json(vehicles);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// used in violations report
const getAdminViolationsByHoaId = async (req, res) => {
  console.log('getAdminViolationsByHoaId')
  try {
    const { hoaId } = req.params;
    const { startDate, endDate } = req.query;
    const isValidDate = (value) => typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) &&
      !Number.isNaN(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value;

    if ((startDate && !isValidDate(startDate)) || (endDate && !isValidDate(endDate)) ||
        (startDate && endDate && startDate > endDate)) {
      return res.status(400).json({ message: "Enter a valid date range (YYYY-MM-DD)" });
    }

    const query = { hoaid: hoaId };
    if (startDate || endDate) {
      query.violation_date = {};
      if (startDate) query.violation_date.$gte = startDate;
      if (endDate) query.violation_date.$lte = endDate;
    }





    //console.log('getAdminAllVehiclesByHoaId query is ',query)

    const violations = await Violation.find(query);
    console.log('violations',violations)
    res.json(violations);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/*
db.collection.find({
  $or: [
    { carownertype: { $ne: "renter" } },
    {
      carownertype: "renter",
      enddate: { $gt: new Date().toISOString().slice(0,10) }
    }
  ]
})
*/





const getVehiclesByHoaIdOwner = async (req, res) => {
  try {
    const { hoaId, role } = req.params;
    // const { filter } = req.query;

    const qry = { hoaid: hoaId };
   
    const vehicles = await Vehicle.find(qry);
    res.json(vehicles);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getVehiclesByHoaIdOwnerId = async (req, res) => {
  try {
    let { hoaId, role, ownerid } = req.params;
    let { filter } = req.query;
    //  console.log("getVehiclesByHoaIdOwnerId role received params:",  req.params);
    //   console.log("getVehiclesByHoaIdOwnerId role received:", role,filter);
    // const oid2 = "616d84252dc9bd0016da9673";
    if (!filter) filter = "owner";
    const qry = { hoaid: hoaId, carownertype: filter, ownerid: ownerid };
    //console.log("Filter received:", filter);
    //  console.log("getVehiclesByHoaIdOwnerId role modified received:", role);
    // console.log("getVehiclesByHoaIdOwnerId oid received:", ownerid);
    //  console.log("vehicle controller getVehiclesByHoaIdOwnerId qry built:", qry);

    const vehicles = await Vehicle.find(qry);
    res.json(vehicles);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// this called from rount allvehicles

// this will get vehicles for a particular userid (multiple userids could belong to the same unit.
const getVehiclesByHoaIdUserId = async (req, res) => {
  try {
    let { hoaId, ownerid } = req.params;
    let { filter } = req.query;
//616d84252dc9bd0016da9673
    // const oid2 = "616d84252dc9bd0016da9673";

  //  const qry = { hoaid: hoaId, ownerid: ownerid };
    //console.log("Filter received:", filter);
    //  console.log("getVehiclesByHoaIdOwnerId role modified received:", role);
    // console.log("getVehiclesByHoaIdOwnerId oid received:", ownerid);
   

  //  const today = new Date();
 //   today.setUTCHours(0, 0, 0, 0);

   // const qry = { hoaid: hoaId, ownerid:ownerid, carownertype: {$ne: "renter"}, checkout: { $gte: today } };
      const qry = { hoaid: hoaId, ownerid:ownerid, carownertype: {$ne: "renter"}};
     //  const qry = { hoaid: hoaId, ownerid:ownerid};
   // console.log("vehicle controller getVehiclesByHoaIdUserId qry built:", qry);

    const vehicles = await Vehicle.find(qry);
    res.json(vehicles);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// this will get all vehicles for the unit regardless of which owner enetered them
const getVehiclesByHoaIdUnitNumber = async (req, res) => {
  try {
    let { hoaId, unitnumber } = req.params;
    let { filter } = req.query;
  //  console.log('filter',filter);
     // const qry = { hoaid: hoaId, unitnumber:unitnumber, carownertype: {$ne: "renter"}};
      const qry = { hoaid: hoaId, unitnumber:unitnumber};
    const vehicles = await Vehicle.find(qry);
    res.json(vehicles);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getVehicleById = async (req, res) => {
  try {
    const { vehicleId } = req.params;
    // console.log("getVehicleById vehicleId:", vehicleId);

    const vehicle = await Vehicle.findById(vehicleId);

    if (!vehicle) {
      return res.status(404).json({ message: "Vehicle not found" });
    }

  //  console.log('VEHICLE CONTROLLER VEHICLE',vehicle)

    res.json(vehicle);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getVehiclesForUnitNumber = async (req, res) => {
  try {
    const { hoaId, unitNumber } = req.params;
    //   const now = new Date();
    // const today = new Date(Date.UTC(
    //   now.getUTCFullYear(),
    //   now.getUTCMonth(),
    //   now.getUTCDate()
    // ));
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);
   // console.log('get vehicles for ',unitNumber);

  //  const qry = { hoaid: hoaId, unitnumber: unitNumber, carownertype: "renter", checkout: { $gte: today } };
   //   const qry = { hoaid: hoaId, unitnumber: unitNumber, carownertype: "renter" };
   //    const qry = { hoaid: hoaId, unitnumber: unitNumber };

    const qry = { hoaid: hoaId, unitnumber: unitNumber, carownertype: {$ne:"owner" }} ;





    //   console.log("getVehiclesForUnitNumber qry built:", qry);

    const vehicles = await Vehicle.find(qry);
    res.json(vehicles);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}

const createVehicle = async (req, res) => {
  try {
    const vehicleData = req.validatedData;
   // console.log('CONTROLLER VD CREATE VEHICLE',vehicleData);
    const vehicle = await Vehicle.create(vehicleData);
    // Log new vehicle creation
    await logHPSRecord(vehicle,vehicleData.startdate,vehicleData.enddate);

    res.status(201).json(vehicle);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateVehicle = async (req, res) => {
  try {
    const { vehicleId } = req.params;
    const vehicleData = req.validatedData;
//    console.log('controller updateVehicle',vehicleData)

    // Fetch old record for comparison
    const oldVehicle = await Vehicle.findById(vehicleId);
    if (!oldVehicle) {
      return res.status(404).json({ message: "Vehicle not found" });
    }

   // console.log('CONTROLLER UPDATE VEHICLE VEHICLE DATA',vehicleData);

    const updatedVehicle = await Vehicle.findByIdAndUpdate(vehicleId, vehicleData, { new: true });
   // console.log('CONTROLLER UPDATE UPDATED VEHICLE',updatedVehicle);

// console.log('UPDATE VEHICLE uodated data',updatedVehicle);
    // Log only if startdate or enddate changed
   // console.log('we are updating vehicle in vehicle controller');
    if (oldVehicle.startdate !== updatedVehicle.startdate || 
        oldVehicle.enddate !== updatedVehicle.enddate) {
      // await logHPSRecord(updatedVehicle, oldVehicle.startdate, oldVehicle.enddate);
      // log the date changes and ignore the old vehicle dates
     //  console.log('we are updated vehicle in vehicle controller', updatedVehicle);
       await logHPSRecordUpdate(vehicleId, updatedVehicle.startdate, updatedVehicle.enddate);
    }

    //const logHPSRecordUpdate = async (vehicleId, newStartDate, newEndDate) => {



    res.status(200).json(updatedVehicle);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateVehiclePayment = async (req, res) => {
  try {
    const { vehicleId } = req.params;
    const { state } = req.body;
    const vehicle = await Vehicle.findById(vehicleId);
    if (!vehicle) {
      return res.status(404).json({ message: "Vehicle not found" });
    }
    vehicle.requires_payment = state.requires_payment;
    await vehicle.save();
    res.status(200).json(vehicle);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteVehicle = async (req, res) => {
  try {
    const { vehicleId } = req.params;

    //  console.log("Deleting vehicle:", vehicleId);

    const vehicle = await Vehicle.findByIdAndDelete(vehicleId);

    if (!vehicle) {
      return res.status(404).json({ message: "Vehicle not found" });
    }

    res.status(200).json({ message: "Vehicle deleted successfully", vehicle });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};




const deleteVehiclesByStatusFlag = async (req, res) => {
  try {
    const { statusFlag } = req.params;

    // console.log("Deleting vehicles with status_flag:", statusFlag);

    const result = await Vehicle.deleteMany({ status_flag: parseInt(statusFlag) });

    //  console.log("Deletion result:", result);

    res.status(200).json({
      message: `${result.deletedCount} vehicle(s) deleted successfully`,
      deletedCount: result.deletedCount
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const batchUpdateDateFields = async (req, res) => {
  try {
  //  console.log("Batch updating vehicle date fields");

    const vehicles = await Vehicle.find({});
    let updatedCount = 0;

    for (const vehicle of vehicles) {
      const updateData = {};

      if (vehicle.startdate) {
       // const checkinDate = new Date(vehicle.startdate + 'T00:00:00Z');
         const checkinDate = vehicle.startdate + 'T00:00:00Z';
        updateData.checkin = checkinDate;
      }

      if (vehicle.enddate) {
       // const checkoutDate = new Date(vehicle.enddate + 'T00:00:00Z');
         const checkoutDate = vehicle.enddate + 'T00:00:00Z';
        updateData.checkout = checkoutDate;
      }

      if (Object.keys(updateData).length > 0) {
        await Vehicle.findByIdAndUpdate(vehicle._id, updateData);
        updatedCount++;
      }
    }

    //  console.log("Batch update result:", updatedCount);

    res.status(200).json({
      message: `${updatedCount} vehicle(s) updated successfully`,
      updatedCount: updatedCount
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const jjvrunquery = async (req, res) => {
  try {
    const { hoaId } = req.params;

    //  console.log("getVehiclesByHoaId Filter received params:", req.params);

    const qry = { hoaid: hoaId };


    //  qry.carownertype = "owner";

    const vehicles = await Vehicle.find(qry);
    // vehicles.forEach(v => {
    //   console.log('vehicle found:',v._id,v.plate);
    // });
    for (let i = 0; i < 30 && i < vehicles.length; i++) {
      let veh = vehicles[i];
      //console.log('vehicle found:',veh.plate,veh.startdate,veh.enddate,veh.checkout);
      //  if (i == 5  ) break;

      console.log('');
      console.log('plate=', veh.plate);
      if (veh.plate == '5KFF614') {
        console.log('FOUND 5KFF614 ****************************************************************************************');
      }
      let co = veh.checkout;

      console.log('indatefrom veh checkout=', co);
      let intime = new Date(co).getTime();
      console.log('intime from veh checkout=', intime);
      let codatestr = new Date(co).toISOString().substring(0, 10) + 'T00:00:00Z';
      console.log('codatestr adjusted with T00:00:00Z  =', codatestr);
      let codate0 = new Date(codatestr);
      console.log('codate0 from T0 string=', codate0);
      let cotime0 = codate0.getTime();
      console.log('cotime0 from T0 string=', cotime0);

      let curdate = new Date();
      console.log('curdate =', curdate);
      let curdatestr = curdate.toISOString().substring(0, 10) + 'T00:00:00Z';
      console.log('curdatestr adjusted with T00:00:00Z  =', curdatestr);
      let curdate0 = new Date(curdatestr);
      console.log('current date from T0 string==', curdate0);
      let curtime0 = curdate0.getTime();


      console.log('curtime0=', curtime0);
      console.log('diff intime-cotime0 from T0 string=', intime - cotime0);
      console.log('diff2 cotime0 from T0 string - curtime0 from T0 string= ', cotime0 - curtime0);
      //  console.log('diff3 cotime0 from T0 string - curtime0 = ', cotime0 - curtime0);

    }
    // res.json(vehicles);
    res.status(200).json({
      message: "we did it! jjvrunquery executed successfully",
      hoaId: hoaId
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
  //  
  // for (let i = 0; i < 10 && i < arr.length; i++) {
  //   console.log(arr[i]);
  // }
  // try {
  //   const { hoaId } = req.params;

  //   console.log("jjvrunquery executing for hoaId:", hoaId);



  //   res.status(200).json({ 
  //     message: "jjvrunquery executed successfully",
  //     hoaId: hoaId
  //   });
  // } catch (error) {
  //   res.status(500).json({ message: error.message });
  // }
};

const getHPSRecordsByHoaId = async (req, res) => {
  try {
    const { hoaId } = req.params;
   // const records = await HPSRecord.find({ hoaid: hoaId }).sort({ createdAt: -1 });
      const records = await HPSRecord.find({ hoaid: hoaId }).sort({ startdate: 1 });
    res.json(records);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteRenterVehicles = async (req, res) => {
  try {
    const { hoaId } = req.params;
    const { date } = req.query;

   // console.log('date to delete is ',date,hoaId);

    //  const countBefore = await Vehicle.countDocuments({ 
    //   hoaid: hoaId, 
    //   carownertype: "renter", 
    //   enddate: { $lt: date } 
    // });
      const countBefore = await Vehicle.countDocuments({ 
      hoaid: hoaId, 
      createdbytype: "other", 
      enddate: { $lt: date } 
    });

 //   console.log('Matching records found:', countBefore);
    

    if (!date) {
      return res.status(400).json({ message: "Date is required" });
    }

    // const result = await Vehicle.deleteMany({
    //   hoaid: hoaId,
    //   carownertype: "renter",
    //   enddate: { $lt: date }
    // });
     const result = await Vehicle.deleteMany({
      hoaid: hoaId,
      createdbytype: "other", 
      enddate: { $lt: date }
    });

    res.status(200).json({
      message: `${result.deletedCount} renter vehicle(s) deleted successfully`,
      deletedCount: result.deletedCount
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteHPSRecords = async (req, res) => {
  try {
    const { hoaId } = req.params;
    const { date } = req.query;

    if (!date) {
      return res.status(400).json({ message: "Date is required" });
    }

    const result = await HPSRecord.deleteMany({
      hoaid: hoaId,
      createdAt: { $lt: new Date(date) }
    });

    res.status(200).json({
      message: `${result.deletedCount} HOA record(s) deleted successfully`,
      deletedCount: result.deletedCount
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const lookupPlate = async (req, res) => {
  const { image } = req.body;
  if (!image) {
    return res.status(400).json({ message: "Image is required" });
  }

  const PLATE_RECOGNIZER_TOKEN = process.env.PLATE_RECOGNIZER_TOKEN;
  if (!PLATE_RECOGNIZER_TOKEN) {
    return res.status(500).json({ message: "Plate Recognizer API token is missing on server" });
  }
 // console.log('lookupPlate got to here', PLATE_RECOGNIZER_TOKEN);

  try {
    const formData = new FormData();
    
    if (typeof image === 'string' && image.startsWith('data:')) {
      const base64Data = image.split(',')[1];
      const buffer = Buffer.from(base64Data, 'base64');
      const blob = new Blob([buffer], { type: 'image/jpeg' });
      formData.append('upload', blob, 'plate.jpg');
    } else {
      formData.append('upload', image);
    }


    formData.append('mmc', 'true');
// console.log('lookupPlate got to here 2 formdata',formData);

    const response = await fetch('https://api.platerecognizer.com/v1/plate-reader/', {
      method: 'POST',
      headers: {
        'Authorization': `Token ${PLATE_RECOGNIZER_TOKEN}`,
      },
      body: formData,
    });

    const data = await response.json();
  //  console.log("WE HAVE A RESPONSE FROM PLATE RECOGNIZER",data);

    if (data && data.results && data.results.length > 0) {
      const result = data.results[0];
      const mmc = result.vehicle || {};
 //     console.log('vehicle controller RESULT PLATE:', result.plate);
   //   console.log('vehicle controller mmc:', mmc);
      
      res.json({
        plate: result.plate.toUpperCase(),
        make: mmc.make ? mmc.make[0].make : '',
        model: mmc.model ? mmc.model[0].model : '',
        color: mmc.color ? mmc.color[0].color : '',
        type: mmc.type ? mmc.type[0].type : '',
        score: result.score,
        dscore: result.dscore,
      });
    } else {
      // console.log("WE HAVE A NO IMAGE FOUND RESPONSE",data);
      res.status(404).json({ message: "No plate detected" });
    }
  } catch (error) {
  //  console.error("Error calling Plate Recognizer API:", error);
    res.status(500).json({ message: "Error calling Plate Recognizer API", error: error.message });
  }
};

export {
  getVehiclesByHoaId, getVehiclesByHoaIdOwner, getVehiclesByHoaIdOwnerId,
  getVehiclesByHoaIdUserId, getVehicleById, createVehicle, updateVehicle, deleteVehicle,
  deleteVehiclesByStatusFlag, batchUpdateDateFields, jjvrunquery, getVehiclesForUnitNumber,
  updateVehiclePayment, getHPSRecordsByHoaId, deleteRenterVehicles, deleteHPSRecords, lookupPlate,
  getOnsiteVehiclesByHoaId,getAdminVehiclesByHoaId,getVehiclesByHoaIdUnitNumber,getAdminAllVehiclesByHoaId,
  getAdminViolationsByHoaId
};
