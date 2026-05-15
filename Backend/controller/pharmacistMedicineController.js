import { errorHandleMiddleware } from "../middleware/errorHandleMiddleware.js";
import ErrorHandler from "../middleware/errorMiddleware.js";
import Medicine from "../model/medicineModel.js";

// Get all medicines (pharmacist)
export const getAllMedicinesPharmacistController = errorHandleMiddleware(
  async (req, res, next) => {
    const medicines = await Medicine.find();
    res.status(200).json({
      success: true,
      medicines,
    });
  }
);

// Add new medicine (pharmacist)
export const addMedicinePharmacistController = errorHandleMiddleware(
  async (req, res, next) => {
    const { name, department, price, description, stock, expiryDate, manufacturer, batchNumber } = req.body;

    if (!name || !department || !price || !description || !expiryDate) {
      return next(new ErrorHandler("Please fill all required fields", 400));
    }

    const medicine = await Medicine.create({
      name,
      department,
      price,
      description,
      stock: stock || 100,
      expiryDate,
      manufacturer,
      batchNumber,
    });

    res.status(201).json({
      success: true,
      message: "Medicine added successfully",
      medicine,
    });
  }
);

// Update medicine (pharmacist)
export const updateMedicinePharmacistController = errorHandleMiddleware(
  async (req, res, next) => {
    const { id } = req.params;
    const updates = req.body;

    const medicine = await Medicine.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });

    if (!medicine) {
      return next(new ErrorHandler("Medicine not found", 404));
    }

    res.status(200).json({
      success: true,
      message: "Medicine updated successfully",
      medicine,
    });
  }
);

// Delete medicine (pharmacist)
export const deleteMedicinePharmacistController = errorHandleMiddleware(
  async (req, res, next) => {
    const { id } = req.params;

    const medicine = await Medicine.findByIdAndDelete(id);

    if (!medicine) {
      return next(new ErrorHandler("Medicine not found", 404));
    }

    res.status(200).json({
      success: true,
      message: "Medicine deleted successfully",
    });
  }
);

// Check stock and expiry (pharmacist)
export const checkStockAndExpiryController = errorHandleMiddleware(
  async (req, res, next) => {
    const medicines = await Medicine.find();

    const lowStockMedicines = medicines.filter(med => med.stock < 10);
    const expiredMedicines = medicines.filter(med => new Date(med.expiryDate) < new Date());
    const expiringSoonMedicines = medicines.filter(med => {
      const expiryDate = new Date(med.expiryDate);
      const now = new Date();
      const diffTime = expiryDate - now;
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return diffDays <= 30 && diffDays > 0;
    });

    res.status(200).json({
      success: true,
      lowStockMedicines,
      expiredMedicines,
      expiringSoonMedicines,
    });
  }
);
