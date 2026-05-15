import express from "express";
import {
  getPatientNotificationsController,
  markNotificationAsReadController,
  markAllNotificationsAsReadController,
  deleteNotificationController,
} from "../controller/notificationController.js";
import { patientTokenAuth } from "../middleware/auth.js";

const router = express.Router();

// Get patient notifications
router.get("/", patientTokenAuth, getPatientNotificationsController);

// Mark notification as read
router.put("/read/:id", patientTokenAuth, markNotificationAsReadController);

// Mark all notifications as read
router.put("/read-all", patientTokenAuth, markAllNotificationsAsReadController);

// Delete notification
router.delete("/:id", patientTokenAuth, deleteNotificationController);

export default router;
