import express from "express";
import {
  getPatientProfileController,
  updatePatientProfileController,
  getPatientAppointmentsController,
  getPatientStatsController,
} from "../controller/patientController.js";
import { patientTokenAuth } from "../middleware/auth.js";

const router = express.Router();

// Get patient profile
router.get("/profile", patientTokenAuth, getPatientProfileController);

// Update patient profile
router.put("/profile", patientTokenAuth, updatePatientProfileController);

// Get patient appointments
router.get("/appointments", patientTokenAuth, getPatientAppointmentsController);

// Get patient stats for overview
router.get("/stats", patientTokenAuth, getPatientStatsController);

export default router;
