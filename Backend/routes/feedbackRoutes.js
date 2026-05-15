import express from "express";
import {
  submitFeedbackController,
  getPatientFeedbackController,
  getDoctorFeedbackController,
  updateFeedbackStatusController,
} from "../controller/feedbackController.js";
import { patientTokenAuth, adminTokenAuth, doctorTokenAuth } from "../middleware/auth.js";

const router = express.Router();

// Submit feedback (patient)
router.post("/submit", patientTokenAuth, submitFeedbackController);

// Get patient feedback
router.get("/patient", patientTokenAuth, getPatientFeedbackController);

// Get feedback for logged-in doctor
router.get("/doctor/me", doctorTokenAuth, getDoctorFeedbackController);

// Get feedback for doctor (admin/doctor)
router.get("/doctor/:doctorId", adminTokenAuth, getDoctorFeedbackController);

// Update feedback status (admin)
router.put("/status/:id", adminTokenAuth, updateFeedbackStatusController);

export default router;
