import express from "express";
import {
  generateBillController,
  getPatientBillsController,
  payBillController,
  verifyBillPaymentController,
  generateMedicineBillController,
  getAllBillsController,
  verifyMedicinePaymentController,
  updateBillStatusController,
} from "../controller/billController.js";
import { adminTokenAuth, patientTokenAuth, pharmacistTokenAuth } from "../middleware/auth.js";

const router = express.Router();

// Generate bill (admin)
router.post("/generate", adminTokenAuth, generateBillController);

// Get patient bills
router.get("/patient", patientTokenAuth, getPatientBillsController);

// Pay bill (patient)
router.post("/pay", patientTokenAuth, payBillController);

// Verify bill payment (patient)
router.post("/verify-payment", patientTokenAuth, verifyBillPaymentController);

// Generate medicine bill (pharmacist)
router.post("/pharmacist/generate-medicine", pharmacistTokenAuth, generateMedicineBillController);

// Get all bills (admin/pharmacist)
router.get("/all", adminTokenAuth, getAllBillsController);

// Get all bills (pharmacist)
router.get("/pharmacist/all", pharmacistTokenAuth, getAllBillsController);

// Verify medicine payment (pharmacist)
router.post("/pharmacist/verify-medicine-payment", pharmacistTokenAuth, verifyMedicinePaymentController);

// Update bill status (pharmacist)
router.put("/pharmacist/update-status/:id", pharmacistTokenAuth, updateBillStatusController);

export default router;
