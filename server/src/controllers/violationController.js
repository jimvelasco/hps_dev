import Violation from "../models/Violation.js";
import User from "../models/User.js";

const getViolationsByHoaId = async (req, res) => {
  try {
    const { hoaId } = req.params;

   // const violations = (await Violation.find({ hoaid: hoaId })).sort({ 'violation_plate': 1 });
     const violations = (await Violation.find({ hoaid: hoaId }).sort({ violation_plate: 1 ,violation_date:-1}));
    res.json(violations);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getViolationById = async (req, res) => {
  try {
    const { violationId } = req.params;

    const violation = await Violation.findById(violationId);

    if (!violation) {
      return res.status(404).json({ message: "Violation not found" });
    }

    res.json(violation);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createViolation = async (req, res) => {
  try {
    const violationData = req.body;

    const violation = await Violation.create(violationData);

    res.status(201).json(violation);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateViolation = async (req, res) => {
  try {
    const { violationId } = req.params;
    const violationData = req.body;

    const violation = await Violation.findByIdAndUpdate(violationId, violationData, { new: true });

    if (!violation) {
      return res.status(404).json({ message: "Violation not found" });
    }

    res.status(200).json(violation);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteViolation = async (req, res) => {
  try {
    const { violationId } = req.params;

    const violation = await Violation.findByIdAndDelete(violationId);

    if (!violation) {
      return res.status(404).json({ message: "Violation not found" });
    }

    res.status(200).json({ message: "Violation deleted successfully", violation });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteViolations = async (req, res) => {
  const { hoaId } = req.params;
  const violationIds = req.body?.violationIds;

  if (!Array.isArray(violationIds) || !violationIds.length ||
      violationIds.some(id => typeof id !== "string" || !/^[a-f0-9]{24}$/i.test(id))) {
    return res.status(400).json({ message: "Provide a non-empty list of valid violation IDs" });
  }

  try {
    const userId = req.user?.userId;
    if (req.user?.role !== "admin" || req.user.hoaId !== hoaId || !userId ||
        !await User.exists({ _id: userId, hoaid: hoaId, role: "admin" })) {
      return res.status(403).json({ message: "Only an admin for this HOA can delete violations" });
    }

    const ids = [...new Set(violationIds.map(id => id.toLowerCase()))];
    const { deletedCount } = await Violation.deleteMany({ hoaid: hoaId, _id: { $in: ids } });
    res.json({ deletedCount });
  } catch (error) {
    console.error("Failed to delete violations:", error.message);
    res.status(500).json({ message: "Failed to delete violations" });
  }
};

export {
  getViolationsByHoaId,
  getViolationById,
  createViolation,
  updateViolation,
  deleteViolation,
  deleteViolations
};
