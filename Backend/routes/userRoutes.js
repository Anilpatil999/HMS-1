import express from "express";
import {
  createAdminController,
  createNewDoctorController,
  createNewPharmacistController,
  createUserController,
  deleteDoctorController,
  deletePatientController,
  deletePharmacistController,
  getAllDoctorController,
  getAllPatientController,
  getAllPharmacistController,
  getSingleAdminController,
  getSingleDoctorController,
  getSinglePharmacistController,
  getSinglePtientController,
  logOutAdmin,
  logOutDoctor,
  logOutPatient,
  logOutPharmacist,
  loginUserController,
  getPatientStatsController,
  getDoctorStatsController,
  getAvailableDoctorsController,
  getMedicineHistoryController,
  updateDoctorProfileController,
} from "../controller/userController.js";
import {
  adminTokenAuth,
  doctorTokenAuth,
  patientTokenAuth,
  pharmacistTokenAuth,
} from "../middleware/auth.js";
const router = express.Router();

// create a user
router.post("/create-patient", createUserController);

// login routes
router.post("/login-user", loginUserController);

// add new admin
// only admin create a admin
router.post("/create-new-admin", adminTokenAuth, createAdminController);

// add new doctor
// only admin create a doctor
router.post("/create-new-doctor", adminTokenAuth, createNewDoctorController);

// get all doctor
router.get("/get-all-doctor", getAllDoctorController);

// get all patient
router.get("/get-all-patient", adminTokenAuth, getAllPatientController);

// get all patients (for pharmacist)
router.get("/patients", pharmacistTokenAuth, getAllPatientController);

// get single patient
router.get("/single-patient", patientTokenAuth, getSinglePtientController);
// get single doctor
router.get("/single-doctor", doctorTokenAuth, getSingleDoctorController);
// get single admin
router.get("/single-admin", adminTokenAuth, getSingleAdminController);
// get single pharmacist
router.get("/single-pharmacist", pharmacistTokenAuth, getSinglePharmacistController);

// logged Out admin
router.get("/logout-admin", adminTokenAuth, logOutAdmin);
// logged Out Patient
router.get("/logout-patient", patientTokenAuth, logOutPatient);
// LogOut Doctor
router.get("/logout-doctor", doctorTokenAuth, logOutDoctor);
// LogOut Pharmacist
router.get("/logout-pharmacist", pharmacistTokenAuth, logOutPharmacist);

// delete single doctor
router.delete("/delete/doctor/:id", adminTokenAuth, deleteDoctorController);
// delete single patient
router.delete("/delete/patient/:id", adminTokenAuth, deletePatientController);
// delete single pharmacist
router.delete("/delete/pharmacist/:id", adminTokenAuth, deletePharmacistController);

// add new pharmacist
router.post("/create-new-pharmacist", adminTokenAuth, createNewPharmacistController);

// get all pharmacists
router.get("/get-all-pharmacist", adminTokenAuth, getAllPharmacistController);

// Patient stats for overview
router.get("/patient-stats", patientTokenAuth, getPatientStatsController);

// Doctor stats for overview
router.get("/doctor-stats", doctorTokenAuth, getDoctorStatsController);

// Get available doctors
router.get("/doctors/available", getAvailableDoctorsController);

// Get medicine history for patient
router.get("/medicines/history", patientTokenAuth, getMedicineHistoryController);

// Update doctor profile
router.put("/update-doctor-profile", doctorTokenAuth, updateDoctorProfileController);

export default router;
