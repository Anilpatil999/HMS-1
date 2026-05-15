import { errorHandleMiddleware } from "../middleware/errorHandleMiddleware.js";
import ErrorHandler from "../middleware/errorMiddleware.js";
import Medicine from "../model/medicineModel.js";

// Get all medicines
export const getAllMedicinesController = errorHandleMiddleware(
  async (req, res, next) => {
    const medicines = await Medicine.find();
    res.status(200).json({
      success: true,
      medicines,
    });
  }
);

// Add new medicine
export const addMedicineController = errorHandleMiddleware(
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

// Update medicine
export const updateMedicineController = errorHandleMiddleware(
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

// Delete medicine
export const deleteMedicineController = errorHandleMiddleware(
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

// Get medicines by department (for doctors)
export const getMedicinesByDepartmentController = errorHandleMiddleware(
  async (req, res, next) => {
    const { department } = req.params;
    const medicines = await Medicine.find({ department });
    if (medicines.length === 0) {
      return next(new ErrorHandler("No medicines found for this department", 404));
    }
    res.status(200).json({
      success: true,
      medicines,
    });
  }
);
