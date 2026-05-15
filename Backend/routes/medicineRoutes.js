import express from "express";
import {
  getAllMedicinesController,
  addMedicineController,
  updateMedicineController,
  deleteMedicineController,
  getMedicinesByDepartmentController,
} from "../controller/medicineController.js";
import {
  getAllMedicinesPharmacistController,
  addMedicinePharmacistController,
  updateMedicinePharmacistController,
  deleteMedicinePharmacistController,
  checkStockAndExpiryController,
} from "../controller/pharmacistMedicineController.js";
import { adminTokenAuth, doctorTokenAuth, pharmacistTokenAuth } from "../middleware/auth.js";

const router = express.Router();

// Get all medicines (admin)
router.get("/all", adminTokenAuth, getAllMedicinesController);

// Add new medicine (admin)
router.post("/add", adminTokenAuth, addMedicineController);

// Update medicine (admin)
router.put("/update/:id", adminTokenAuth, updateMedicineController);

// Delete medicine (admin)
router.delete("/delete/:id", adminTokenAuth, deleteMedicineController);

// Get medicines by department (doctor)
router.get("/department/:department", doctorTokenAuth, getMedicinesByDepartmentController);

// Get all medicines (doctor)
router.get("/", doctorTokenAuth, getAllMedicinesController);

// Pharmacist routes
// Get all medicines (pharmacist)
router.get("/pharmacist/all", pharmacistTokenAuth, getAllMedicinesPharmacistController);

// Add new medicine (pharmacist)
router.post("/pharmacist/add", pharmacistTokenAuth, addMedicinePharmacistController);

// Update medicine (pharmacist)
router.put("/pharmacist/update/:id", pharmacistTokenAuth, updateMedicinePharmacistController);

// Delete medicine (pharmacist)
router.delete("/pharmacist/delete/:id", pharmacistTokenAuth, deleteMedicinePharmacistController);

// Check stock and expiry (pharmacist)
router.get("/pharmacist/stock-expiry", pharmacistTokenAuth, checkStockAndExpiryController);

export default router;
