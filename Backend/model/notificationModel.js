import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema({
  patientId: {
    type: mongoose.Schema.ObjectId,
    ref: "User",
    required: [true, "Patient ID is required"],
  },
  title: {
    type: String,
    required: [true, "Title is required"],
  },
  message: {
    type: String,
    required: [true, "Message is required"],
  },
  type: {
    type: String,
    required: [true, "Type is required"],
    enum: ["Appointment", "Prescription", "Lab Report", "Bill", "Payment", "General"],
  },
  isRead: {
    type: Boolean,
    default: false,
  },
  relatedId: {
    type: mongoose.Schema.ObjectId, // Can reference Appointment, Prescription, etc.
  },
  priority: {
    type: String,
    enum: ["Low", "Medium", "High"],
    default: "Medium",
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  readAt: {
    type: Date,
  },
});

const Notification = mongoose.model("Notification", notificationSchema);
export default Notification;
