import { errorHandleMiddleware } from "../middleware/errorHandleMiddleware.js";
import ErrorHandler from "../middleware/errorMiddleware.js";
import Prescription from "../model/prescriptionModel.js";

// Get all prescriptions (pharmacist)
export const getAllPrescriptionsController = errorHandleMiddleware(
  async (req, res, next) => {
    const prescriptions = await Prescription.find()
      .populate("patientId", "firstName lastName email")
      .populate("doctorId", "firstName lastName doctorDepartment")
      .populate("appointmentId", "appointment_date department")
      .populate("medicines.medicineId", "name")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      prescriptions,
    });
  }
);

// Get prescription by ID (pharmacist)
export const getPrescriptionByIdController = errorHandleMiddleware(
  async (req, res, next) => {
    const { id } = req.params;
    const prescription = await Prescription.findById(id)
      .populate("patientId", "firstName lastName email phone")
      .populate("doctorId", "firstName lastName doctorDepartment")
      .populate("appointmentId", "appointment_date department")
      .populate("medicines.medicineId", "name stock expiryDate");

    if (!prescription) {
      return next(new ErrorHandler("Prescription not found", 404));
    }

    res.status(200).json({
      success: true,
      prescription,
    });
  }
);

// Update prescription status (pharmacist)
export const updatePrescriptionStatusController = errorHandleMiddleware(
  async (req, res, next) => {
    const { id } = req.params;
    const { status } = req.body;

    const prescription = await Prescription.findByIdAndUpdate(
      id,
      { status },
      { new: true, runValidators: true }
    );

    if (!prescription) {
      return next(new ErrorHandler("Prescription not found", 404));
    }

    res.status(200).json({
      success: true,
      message: "Prescription status updated successfully",
      prescription,
    });
  }
);
