import express from "express";
import {
  getMedicinesByDepartmentController,
  createPrescriptionController,
  createRazorpayOrderController,
  verifyPaymentController,
  getPrescriptionController,
  getPrescriptionHistoryController,
  createRazorpayOrderForPharmacist,
  verifyPaymentForPharmacist,
} from "../controller/prescriptionController.js";
import {
  getAllPrescriptionsController,
  getPrescriptionByIdController,
  updatePrescriptionStatusController,
} from "../controller/pharmacistPrescriptionController.js";
import { doctorTokenAuth, patientTokenAuth, pharmacistTokenAuth } from "../middleware/auth.js";

const router = express.Router();

// Get medicines by department (for doctors)
router.get("/medicines/:department", doctorTokenAuth, getMedicinesByDepartmentController);

// Create prescription (for doctors)
router.post("/create", doctorTokenAuth, createPrescriptionController);

// Create Razorpay order (for patients)
router.post("/create-order", patientTokenAuth, createRazorpayOrderController);

// Verify payment (for patients)
router.post("/verify-payment", patientTokenAuth, verifyPaymentController);

// Get prescription (for patients)
router.get("/:id", patientTokenAuth, getPrescriptionController);

// Get prescription history (for patients)
router.get("/history/patient", patientTokenAuth, getPrescriptionHistoryController);

// Pharmacist routes
// Get all prescriptions (pharmacist)
router.get("/pharmacist/all", pharmacistTokenAuth, getAllPrescriptionsController);

// Get prescription by ID (pharmacist)
router.get("/pharmacist/:id", pharmacistTokenAuth, getPrescriptionByIdController);

// Update prescription status (pharmacist)
router.put("/pharmacist/status/:id", pharmacistTokenAuth, updatePrescriptionStatusController);

// Create Razorpay order for pharmacist
router.post("/pharmacist/create-order", pharmacistTokenAuth, createRazorpayOrderForPharmacist);

// Verify payment for pharmacist
router.post("/pharmacist/verify-payment", pharmacistTokenAuth, verifyPaymentForPharmacist);

export default router;
