import express from "express";
import {
  createMedicineOrderController,
  getPatientMedicineOrdersController,
  payMedicineOrderController,
  verifyMedicineOrderPaymentController,
  updateMedicineOrderStatusController,
} from "../controller/medicineOrderController.js";
import { patientTokenAuth, adminTokenAuth } from "../middleware/auth.js";

const router = express.Router();

// Create medicine order (patient)
router.post("/create", patientTokenAuth, createMedicineOrderController);

// Get patient medicine orders
router.get("/patient", patientTokenAuth, getPatientMedicineOrdersController);

// Pay for medicine order (patient)
router.post("/pay", patientTokenAuth, payMedicineOrderController);

// Verify medicine order payment (patient)
router.post("/verify-payment", patientTokenAuth, verifyMedicineOrderPaymentController);

// Update order status (admin)
router.put("/status/:id", adminTokenAuth, updateMedicineOrderStatusController);

export default router;
