import express from "express";
import {
  createAppointmentController,
  deleteAppointmentController,
  getAllAppointmentController,
  updateAppointmentController,
  getDoctorAppointmentsController,
  getDoctorAppointmentHistoryController,
  getDoctorAvailabilityController,
} from "../controller/appointmentController.js";
import { adminTokenAuth, patientTokenAuth, doctorTokenAuth } from "../middleware/auth.js";

const router = express.Router();

// create appiontment
router.post(
  "/create-appointment",
  patientTokenAuth,
  createAppointmentController
);

// get all appointment
router.get("/get-all-appointment", adminTokenAuth, getAllAppointmentController);

// delete a single appointment
router.delete(
  "/delete-appointment/:id",
  adminTokenAuth,
  deleteAppointmentController
);

router.put(
  "/update-status-appointment/:id",
  adminTokenAuth,
  updateAppointmentController
);

// get appointments for a specific doctor
router.get(
  "/get-doctor-appointments",
  doctorTokenAuth,
  getDoctorAppointmentsController
);

// update appointment status by doctor
router.put(
  "/update/:id",
  doctorTokenAuth,
  updateAppointmentController
);

// get appointment history for doctor
router.get(
  "/doctor-history",
  doctorTokenAuth,
  getDoctorAppointmentHistoryController
);

// get doctor availability
router.get(
  "/doctor-availability/:doctorId/:date",
  getDoctorAvailabilityController
);

export default router;
