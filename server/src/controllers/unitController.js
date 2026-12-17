import Unit from "../models/Unit.js";
import User from "../models/User.js";
import Vehicle from "../models/Vehicle.js";
import jwt from "jsonwebtoken";
import sgMail from "@sendgrid/mail";




const getUnits = async (req, res) => {
  //console.log('getting units');
  const { hoaid, hoaId, role } = req.query;
  const targetHoaId = hoaid || hoaId;

  const filter = {};
  if (targetHoaId) {
    filter.hoaid = targetHoaId;
  }

  if (role) {
    filter.role = role;
  } else if (targetHoaId && !req.query.all) {
    // Default to owner if hoaid is provided but no specific role or 'all' flag
    // filter.role = 'owner'; 
    // Actually, it's better to NOT hardcode 'owner' if we want to find renters too.
    // But many places might expect only owners.
    // Let's see... if I comment out the hardcoded role, it will return all roles for that HOA.
  }

  const units = await Unit.find(filter).sort({ unitnumber: 1 });
  res.json(units);
};

const getUserCreationTime = (user) => {
  const timestamp = Date.parse(user.createdAt || user.date);
  if (Number.isFinite(timestamp)) return timestamp;
  const id = String(user._id);
  return /^[a-f\d]{24}$/i.test(id) ? parseInt(id.slice(0, 8), 16) * 1000 : Number.MAX_SAFE_INTEGER;
};

const isUnitPinAdmin = async (userId, hoaid) => {
  const currentUser = userId && await User.findById(userId).select("role hoaid").lean();
  return currentUser?.role === "admin" && currentUser.hoaid === hoaid;
};

const getUnitPincodes = async (req, res) => {
  try {
    const { hoaid } = req.params;
    if (!await isUnitPinAdmin(req.user.userId, hoaid)) {
      return res.status(403).json({ message: "Only an admin for this HOA can view unit PINs" });
    }

    const [units, owners] = await Promise.all([
      Unit.find({ hoaid }).select("unitnumber available_for_rent pincodeary.action pincodeary.pincode").sort({ unitnumber: 1 }).lean(),
      User.find({ hoaid, role: "owner" }).select("unitnumber name first_name last_name phone createdAt date").lean()
    ]);

    const primaryOwnerByUnit = new Map();
    owners.sort((a, b) => getUserCreationTime(a) - getUserCreationTime(b) || String(a._id).localeCompare(String(b._id)));
    for (const owner of owners) {
      if (!primaryOwnerByUnit.has(owner.unitnumber)) primaryOwnerByUnit.set(owner.unitnumber, owner);
    }

    const rows = units.map(unit => {
      const owner = primaryOwnerByUnit.get(unit.unitnumber);
      const pinsForAction = (action) => (unit.pincodeary ?? [])
        .filter(entry => entry?.action === action && entry.pincode)
        .map(entry => entry.pincode);

      return {
        _id: unit._id,
        unitnumber: unit.unitnumber,
        available_for_rent: unit.available_for_rent,
        renterPincodes: pinsForAction("renter"),
        dayUsePincodes: pinsForAction("dayuseonly"),
        primaryUser: owner ? {
          name: [owner.first_name, owner.last_name].filter(Boolean).join(" ") || owner.name || "",
          phone: owner.phone || ""
        } : null
      };
    });

    res.set("Cache-Control", "no-store").json(rows);
  } catch {
    res.status(500).json({ message: "Failed to load unit PINs" });
  }
};

const pinColumns = {
  renterPincodes: "renter",
  dayUsePincodes: "dayuseonly"
};
const displayedPinActions = new Set(Object.values(pinColumns));
const getPinValue = (entry) => entry?.pincode?.trim() ?? "";

const updateUnitPincodes = async (req, res) => {
  const savedUnitIds = [];
  try {
    const { hoaid } = req.params;
    if (!await isUnitPinAdmin(req.user.userId, hoaid)) {
      return res.status(403).json({ message: "Only an admin for this HOA can change unit PINs" });
    }

    const { changes } = req.validatedData;
    const units = await Unit.find({ hoaid }).select("pincodeary").lean();
    const unitsById = new Map(units.map(unit => [String(unit._id), unit]));
    const reservedPins = new Set(units.flatMap(unit => (unit.pincodeary ?? [])
      .filter(entry => displayedPinActions.has(entry?.action))
      .map(getPinValue)));
    const operations = [];
    const staleMessage = "Unit PINs changed since they were loaded. Reload the page before trying again.";

    for (const change of changes) {
      const unit = unitsById.get(change.unitId);
      if (!unit) {
        return res.status(404).json({ message: "One or more selected units were not found for this HOA" });
      }

      const entries = unit.pincodeary ?? [];
      const unitPins = new Set(entries.map(getPinValue));
      const fields = {};
      for (const [column, action] of Object.entries(pinColumns)) {
        if (!change[column]) continue;
        const { previous, replacement } = change[column];
        const indexes = entries.flatMap((entry, index) => (
          entry?.action === action && getPinValue(entry) ? [index] : []
        ));
        if (indexes.length !== previous.length || indexes.some((index, i) => getPinValue(entries[index]) !== previous[i])) {
          return res.status(409).json({ message: staleMessage });
        }
        for (const [i, index] of indexes.entries()) {
          const pin = replacement[i];
          if (reservedPins.has(pin) || unitPins.has(pin)) {
            return res.status(409).json({ message: "A new PIN is already in use. Randomize the affected PINs again before saving." });
          }
          reservedPins.add(pin);
          fields[`pincodeary.${index}.pincode`] = pin;
        }
      }
      operations.push({ unit, fields });
    }

    for (const { unit, fields } of operations) {
      const result = await Unit.collection.updateOne({
        _id: unit._id,
        hoaid,
        pincodeary: { $eq: unit.pincodeary }
      }, { $set: fields, $currentDate: { updatedAt: true } });
      if (result.matchedCount !== 1) {
        return res.status(409).json({ message: staleMessage, savedUnitIds });
      }
      savedUnitIds.push(String(unit._id));
    }

    return res.json({ savedUnitIds });
  } catch {
    return res.status(500).json({ message: "Could not save all unit PIN changes. Please try again.", savedUnitIds });
  }
};

const getUnit = async (req, res) => {
  // console.log('getting units');
  const { hoaid, unitnumber } = req.params;
  let qry = { hoaid: hoaid, unitnumber: unitnumber }


  const unit = await Unit.findOne(qry);
  res.json(unit);
};

//  const createUnit = async (req, res) => {
//   try {
//      } catch (error) {
//      res.status(500).json({ message: error.message });
//   }
//  }

const createUnit = async (req, res) => {
  try {
    const { hoaid,
      unitnumber, bedrooms, pincode, pincodeary, available_for_rent, day_use_only, is_resident, inventory_allowed_owner,
      //  parking_allowed_unit, 
       parking_allowed_renter,
      parking_allowed_owner, owner_free_parking, renter_free_parking, company,
      daypasses_allowed_owner,
      parking_allowed_tenant,
      tenant_free_parking_spots,
      daypasses_allowed_tenant,
      daypasses_allowed_renter } = req.body;

    const currentUser = await User.findById(req.user.userId);
    if (!currentUser || currentUser.role !== "admin" || currentUser.hoaid !== hoaid) {
      return res.status(403).json({ message: "Only an HOA admin can create units" });
    }

    // const existingEmail = await User.findOne({ email, hoaid });
    // if (existingEmail) {
    //   return res.status(400).json({ message: "Email address already exists for this HOA" });
    // }

    if (unitnumber) {
      const existingUnit = await Unit.findOne({ unitnumber, hoaid });
      if (existingUnit) {
        return res.status(400).json({ message: "Unit number already exists for this HOA" });
      }
    }

    const unit = await Unit.create({
      hoaid,
      unitnumber,
      bedrooms,
      company,
      pincode,
      pincodeary,
      available_for_rent,
      day_use_only,
      is_resident,
      inventory_allowed_owner,
      // parking_allowed_unit,
      parking_allowed_renter,
      parking_allowed_owner,
      owner_free_parking,
      renter_free_parking,


      daypasses_allowed_owner,
      parking_allowed_tenant,
      tenant_free_parking_spots,
      daypasses_allowed_tenant,
      daypasses_allowed_renter
    });

    res.status(201).json({
      message: "Unit created successfully",
      unit: {
        _id: unit._id,
        unitnumber: unit.unitnumber,
        is_resident: unit.is_resident,
        day_use_only: unit.day_use_only,
        hoaid: unit.hoaid
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// const createUnit = async (req, res) => {
//   try {
//     const { hoaid,
//       unitnumber, bedrooms,  pincode, inventory_allowed_owner, parking_allowed_renter,
//       parking_allowed_owner, owner_free_parking, renter_free_parking, company } = req.body;
//     const existingEmail = await User.findOne({ email, hoaid });
//     if (existingEmail) {
//       return res.status(400).json({ message: "Email address already exists for this HOA" });
//     }

//     if (unitnumber) {
//       const existingUnit = await User.findOne({ unitnumber, hoaid });
//       if (existingUnit) {
//         return res.status(400).json({ message: "Unit number already exists for this HOA" });
//       }
//     }

//     const user = await User.create({
//       first_name,
//       last_name,
//       phone,
//       email,
//       password,
//       hoaid,
//       unitnumber,
//       bedrooms,
//       role,
//       company,
//       pincode,
//       inventory_allowed_owner,
//       parking_allowed_renter,
//       parking_allowed_owner,
//       owner_free_parking,
//       renter_free_parking
//     });

//     res.status(201).json({
//       message: "User created successfully",
//       user: {
//         _id: user._id,
//         first_name: user.first_name,
//         last_name: user.last_name,
//         email: user.email,
//         phone: user.phone,
//         role: user.role,
//         unitnumber: user.unitnumber
//       }
//     });
//   } catch (error) {
//     res.status(500).json({ message: error.message });
//   }
// };




const updateUnit = async (req, res) => {
  try {
    //  const { id } = req.params;
    const { hoaid, unitnumber, bedrooms, company,
      pincode, pincodeary, available_for_rent, day_use_only, is_resident, inventory_allowed_owner, 
      // parking_allowed_unit, 
      parking_allowed_renter,
      parking_allowed_owner, owner_free_parking, renter_free_parking,
      daypasses_allowed_owner,
      parking_allowed_tenant,
      tenant_free_parking_spots,
      daypasses_allowed_tenant,
      daypasses_allowed_renter } = req.body;
 //   console.log("UNIT CONTROLLER updateUnit body:", req.body);
    let qry = { hoaid: hoaid, unitnumber: unitnumber }
    //console.log('update unit query is ',qry)


    const unit = await Unit.findOne(qry);
    if (!unit) {
      return res.status(404).json({ message: "Unit not found" });
    }

    const currentUser = await User.findById(req.user.userId);
    if (!currentUser || currentUser.hoaid !== unit.hoaid ||
      (currentUser.role !== "admin" && (currentUser.role !== "owner" || currentUser.unitnumber !== unit.unitnumber))) {
      return res.status(403).json({ message: "Not authorized to update this unit" });
    }

    if (currentUser.role !== "admin" && day_use_only !== undefined) {
      return res.status(403).json({ message: "Only an HOA admin can change day use only" });
    }

    if (currentUser.role !== "admin" && pincodeary !== undefined) {
      const allowedFields = ["_id", "pincode", "action", "description", "uses_allowed", "uses_used", "expire_date"];
      const validEntries = Array.isArray(pincodeary) && pincodeary.length === unit.pincodeary.length &&
        pincodeary.every((entry, index) => {
          const original = unit.pincodeary[index];
          return entry && Object.keys(entry).every(key => allowedFields.includes(key)) &&
            entry.action === original.action &&
            entry.uses_allowed === original.uses_allowed &&
            entry.uses_used === original.uses_used &&
            (entry.expire_date ?? "") === (original.expire_date ?? "");
        });
      if (!validEntries) {
        return res.status(403).json({ message: "Owners can only change PIN values and descriptions" });
      }
      pincodeary.forEach((entry, index) => {
        unit.pincodeary[index].pincode = entry.pincode;
        unit.pincodeary[index].description = entry.description ?? "";
      });
    }

    // console.log('got to here updateUnit', unit)

    // if (unitnumber !== undefined && unitnumber !== user.unitnumber) {
    //   const existingUnit = await User.findOne({ unitnumber, hoaid: user.hoaid, _id: { $ne: id } });
    //   if (existingUnit) {
    //     return res.status(400).json({ message: "Unit number already exists for this HOA" });
    //   }
    // }

    // if (first_name !== undefined) user.first_name = first_name;
    // if (last_name !== undefined) user.last_name = last_name;
    // if (phone !== undefined) user.phone = phone;
    // if (email !== undefined) user.email = email;
    if (unitnumber !== undefined) unit.unitnumber = unitnumber;
    if (bedrooms !== undefined) unit.bedrooms = bedrooms;
    if (company !== undefined) unit.company = company;
    if (pincode !== undefined) unit.pincode = pincode;
    if (currentUser.role === "admin" && pincodeary !== undefined) unit.pincodeary = pincodeary;
    if (available_for_rent !== undefined) unit.available_for_rent = available_for_rent;
    if (currentUser.role === "admin" && day_use_only !== undefined) unit.day_use_only = day_use_only;
    if (is_resident !== undefined) unit.is_resident = is_resident;
    //  if (is_verified !== undefined) user.is_verified = is_verified;
    //  if (has_read_terms !== undefined) user.has_read_terms = has_read_terms;
    if (inventory_allowed_owner !== undefined) unit.inventory_allowed_owner = inventory_allowed_owner;
    // if (currentUser.role === "admin" && parking_allowed_unit !== undefined) unit.parking_allowed_unit = parking_allowed_unit;
    if (parking_allowed_renter !== undefined) unit.parking_allowed_renter = parking_allowed_renter;
    if (parking_allowed_owner !== undefined) unit.parking_allowed_owner = parking_allowed_owner;
    if (owner_free_parking !== undefined) unit.owner_free_parking = owner_free_parking;
    if (renter_free_parking !== undefined) unit.renter_free_parking = renter_free_parking;

    if (daypasses_allowed_owner !== undefined) unit.daypasses_allowed_owner = daypasses_allowed_owner;
    if (parking_allowed_tenant !== undefined) unit.parking_allowed_tenant = parking_allowed_tenant;
    if (tenant_free_parking_spots !== undefined) unit.tenant_free_parking_spots = tenant_free_parking_spots;
    if (daypasses_allowed_tenant !== undefined) unit.daypasses_allowed_tenant = daypasses_allowed_tenant;
    if (daypasses_allowed_renter !== undefined) unit.daypasses_allowed_renter = daypasses_allowed_renter;

    // unit.parking_allowed_tenant: 2,
    // unit.tenant_free_parking_spots: 2,
    // unit.daypasses_allowed_tenant: 0,
    // unit.daypasses_allowed_renter: 0

   // console.log('UNIT CONTROLLER UNIT MODIFIED DATA',unit)

    await unit.save();

    res.json({
      message: "Unit has been updated successfully",
      unit: {
        inventory_allowed_owner: unit.inventory_allowed_owner,
        pincode: unit.pincode,
        hoaid: unit.hoaid,
        unitnumber: unit.unitnumber,
        is_resident: unit.is_resident,
        day_use_only: unit.day_use_only,
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


const deleteUnit = async (req, res) => {
  try {
    const { hoaid, unitnumber } = req.params;
    const currentUser = await User.findById(req.user.userId);
    if (!currentUser || currentUser.role !== "admin" || currentUser.hoaid !== hoaid) {
      return res.status(403).json({ message: "Only an HOA admin can delete units" });
    }

    const unit = await Unit.findOneAndDelete({ hoaid, unitnumber });
    if (!unit) {
      return res.status(404).json({ message: "Unit not found" });
    }

    const deletedUsers = await User.deleteMany({ hoaid, unitnumber });
    const deletedVehicles = await Vehicle.deleteMany({ hoaid, unitnumber });

    res.status(200).json({
      message: "Unit, associated users, and vehicles deleted successfully",
      deletedUsersCount: deletedUsers.deletedCount,
      deletedVehiclesCount: deletedVehicles.deletedCount,
      unit: {
        _id: unit._id,
        unitnumber: unit.unitnumber
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


const updateAllUnits = async (req, res) => {
  try {
    const { owner_free_parking, renter_free_parking, inventory_allowed_owner, parking_allowed_renter, 
      parking_allowed_owner, hoaid, unitnumber } = req.body;

    if (!hoaid) {
      return res.status(400).json({ message: "HOA ID is required" });
    }

    const updateFields = {};
    if (owner_free_parking !== undefined && owner_free_parking !== "" && owner_free_parking !== null) {
      updateFields.owner_free_parking = parseInt(owner_free_parking);
    }
    if (renter_free_parking !== undefined && renter_free_parking !== "" && renter_free_parking !== null) {
      updateFields.renter_free_parking = parseInt(renter_free_parking);
    }
    if (inventory_allowed_owner !== undefined && inventory_allowed_owner !== "" && inventory_allowed_owner !== null) {
      updateFields.inventory_allowed_owner = parseInt(inventory_allowed_owner);
    }
    if (parking_allowed_renter !== undefined && parking_allowed_renter !== "" && parking_allowed_renter !== null) {
      updateFields.parking_allowed_renter = parseInt(parking_allowed_renter);
    }
    if (parking_allowed_owner !== undefined && parking_allowed_owner !== "" && parking_allowed_owner !== null) {
      updateFields.parking_allowed_owner = parseInt(parking_allowed_owner);
    }

    if (Object.keys(updateFields).length === 0) {
      return res.status(400).json({ message: "No fields to update" });
    }

    //  console.log('updateFields',updateFields);

    const result = await Unit.updateMany({ hoaid }, { $set: updateFields });

    res.json({
      message: `Successfully updated ${result.modifiedCount} units`,
      updatedCount: result.modifiedCount
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};



export {
  getUnits, createUnit, deleteUnit, updateUnit, getUnit, updateAllUnits, getUnitPincodes, updateUnitPincodes
}